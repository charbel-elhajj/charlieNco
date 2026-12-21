"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getStaffSession } from "@/lib/auth-session";
import { utcNoonFromIso } from "@/lib/bookings.server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

/**
 * Actions « fiches » de l'espace interne (/admin/dogs). Chaque action vérifie
 * la session Better Auth (rôles admin/owner) côté serveur — le proxy et l'UI
 * ne sont jamais la seule barrière — valide tout au Zod (messages français)
 * et ne fuit jamais une erreur brute de la base.
 */

export interface DogActionFeedback {
  readonly ok: boolean;
  readonly message: string;
  /** Renseignée à la création pour que l'UI navigate vers la fiche créée. */
  readonly dogId?: string;
}

const SESSION_EXPIRED: DogActionFeedback = {
  ok: false,
  message: "Session expirée. Reconnectez-vous pour continuer.",
};

const INVALID_FORM: DogActionFeedback = {
  ok: false,
  message: "Formulaire incomplet ou invalide. Vérifiez les champs en rouge.",
};

const NOT_FOUND: DogActionFeedback = {
  ok: false,
  message: "Pensionnaire introuvable — il a peut-être été supprimé.",
};

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.");

/** Date ISO obligatoire OU chaîne vide (champ facultatif). */
const isoOrEmpty = z.union([isoDate, z.literal("")]);

/** Same semantics as the public /eligibilite form. */
const dogCoreShape = {
  dogName: z.string().trim().min(1).max(80),
  breed: z.string().trim().min(1).max(120),
  weightKg: z
    .string()
    .trim()
    .min(1)
    .transform((value) => Number.parseFloat(value.replace(",", ".")))
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: "Poids du chien invalide.",
    }),
  isNeutered: z.boolean(),
  sociabilityNotes: z.string().trim().max(2000),
  medicalNotes: z.string().trim().max(2000),
  kennelCoughIso: isoDate,
  rabiesIso: isoOrEmpty,
  /** Facultatif : la fiche publique n'a jamais demandé cette date. */
  birthIso: isoOrEmpty,
} as const;

/** Coordonnées famille :mêmes champs que le formulaire public. */
const ownerShape = {
  ownerFirstName: z.string().trim().min(1).max(80),
  ownerLastName: z.string().trim().min(1).max(120),
  ownerEmail: z
    .string()
    .trim()
    .email("Adresse e-mail invalide.")
    .max(254)
    .transform((value) => value.toLowerCase()),
  ownerPhone: z.string().trim().min(6).max(30),
  ownerAddress: z.string().trim().min(5).max(300),
  emergencyContactName: z.string().trim().min(2).max(120),
  emergencyContactPhone: z.string().trim().min(6).max(30),
} as const;

const createDogSchema = z.intersection(
  z.discriminatedUnion("clientMode", [
    z.object({
      clientMode: z.literal("existing"),
      clientId: z.string().trim().min(1),
    }),
    z.object({ clientMode: z.literal("new"), ...ownerShape }),
  ]),
  z.object(dogCoreShape),
);

export type CreateDogPayload = z.input<typeof createDogSchema>;

const updateDogSchema = z.object({ ...dogCoreShape, ...ownerShape });

export type UpdateDogPayload = z.input<typeof updateDogSchema>;

/** Données `dog.create/update` à partir du coeur validé (mêmes sémantiques). */
function dogData(dog: z.infer<z.ZodObject<typeof dogCoreShape>>) {
  return {
    name: dog.dogName,
    breed: dog.breed,
    weightKg: dog.weightKg,
    isNeutered: dog.isNeutered,
    sociabilityNotes: dog.sociabilityNotes || null,
    medicalNotes: dog.medicalNotes || null,
    kennelCoughVaccineExpiry: utcNoonFromIso(dog.kennelCoughIso),
    rabiesVaccineExpiry: dog.rabiesIso ? utcNoonFromIso(dog.rabiesIso) : null,
    birthDate: dog.birthIso ? utcNoonFromIso(dog.birthIso) : null,
  };
}

function revalidateDogPages(dogId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/dogs");
  if (dogId) revalidatePath(`/admin/dogs/${dogId}`);
}

/** Traduit les erreurs Prisma connues en messages français, jamais de brut. */
function mapDogError(error: unknown): DogActionFeedback {
  console.error("[dogs] Erreur action fiche :", error);
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return {
        ok: false,
        message:
          "Cet e-mail client existe déjà — choisissez « Client existant » plutôt que « Nouveau client ».",
      };
    }
    if (error.code === "P2025") return NOT_FOUND;
    if (error.code === "P2003") {
      return {
        ok: false,
        message:
          "Opération impossible : une donnée liée bloque cette modification.",
      };
    }
  }
  return {
    ok: false,
    message: "Opération impossible. Réessayez ou prévenez l'administrateur.",
  };
}

function invalid(error: z.ZodError): DogActionFeedback {
  console.warn("[dogs] Formulaire invalide :", error.issues);
  return INVALID_FORM;
}

/** Créer un chien + (soit un client existant, soit un nouveau à la volée). */
export async function createDog(
  payload: CreateDogPayload,
): Promise<DogActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  const parsed = createDogSchema.safeParse(payload);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  try {
    const dog = await prisma.$transaction(async (tx) => {
      const client =
        data.clientMode === "existing"
          ? await tx.client.findUniqueOrThrow({ where: { id: data.clientId } })
          : await tx.client.create({
              data: {
                firstName: data.ownerFirstName,
                lastName: data.ownerLastName,
                email: data.ownerEmail,
                phone: data.ownerPhone,
                address: data.ownerAddress,
                emergencyContactName: data.emergencyContactName,
                emergencyContactPhone: data.emergencyContactPhone,
              },
            });

      return tx.dog.create({
        data: { ...dogData(data), clientId: client.id },
      });
    });

    revalidateDogPages(dog.id);
    return {
      ok: true,
      message: `${dog.name} a rejoint la famille.`,
      dogId: dog.id,
    };
  } catch (error) {
    return mapDogError(error);
  }
}

/** Mettre à jour la fiche du chien ET les coordonnées de sa famille. */
export async function updateDog(
  dogId: string,
  payload: UpdateDogPayload,
): Promise<DogActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  const parsed = updateDogSchema.safeParse(payload);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  try {
    const dog = await prisma.$transaction(async (tx) => {
      const current = await tx.dog.findUnique({ where: { id: dogId } });
      if (!current) return null;

      await tx.client.update({
        where: { id: current.clientId },
        data: {
          firstName: data.ownerFirstName,
          lastName: data.ownerLastName,
          email: data.ownerEmail,
          phone: data.ownerPhone,
          address: data.ownerAddress,
          emergencyContactName: data.emergencyContactName,
          emergencyContactPhone: data.emergencyContactPhone,
        },
      });

      return tx.dog.update({ where: { id: dogId }, data: dogData(data) });
    });

    if (!dog) return NOT_FOUND;
    revalidateDogPages(dog.id);
    return { ok: true, message: `Fiche de ${dog.name} mise à jour.` };
  } catch (error) {
    return mapDogError(error);
  }
}

/** Archiver : fiche inactive, historique de séjours conservé. */
export async function archiveDog(dogId: string): Promise<DogActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  const updated = await prisma.dog.updateMany({
    where: { id: dogId },
    data: { archivedAt: new Date() },
  });
  if (updated.count === 0) return NOT_FOUND;

  revalidateDogPages(dogId);
  return {
    ok: true,
    message:
      "Fiche archivée : ce pensionnaire n'apparaît plus dans la liste active, son historique reste consultable.",
  };
}

/** Restaurer une fiche archivée. */
export async function restoreDog(dogId: string): Promise<DogActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  const updated = await prisma.dog.updateMany({
    where: { id: dogId },
    data: { archivedAt: null },
  });
  if (updated.count === 0) return NOT_FOUND;

  revalidateDogPages(dogId);
  return { ok: true, message: "Fiche réactivée. Les réservations sont de nouveau possibles." };
}

/**
 * Suppression dure : UNIQUEMENT si le chien n'a aucun séjour enregistré
 * (sinon l'historique des réservations serait détruit par la cascade).
 */
export async function deleteDog(dogId: string): Promise<DogActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  try {
    const dog = await prisma.dog.findUnique({
      where: { id: dogId },
      include: { _count: { select: { bookings: true } } },
    });
    if (!dog) return NOT_FOUND;

    if (dog._count.bookings > 0) {
      return {
        ok: false,
        message: `Suppression impossible : ${dog.name} a ${dog._count.bookings} séjour(s) enregistré(s), l'historique doit rester consultable. Archivez plutôt la fiche.`,
      };
    }

    await prisma.dog.delete({ where: { id: dogId } });
    revalidateDogPages();
    return {
      ok: true,
      message: `Fiche de ${dog.name} définitivement supprimée.`,
    };
  } catch (error) {
    return mapDogError(error);
  }
}
