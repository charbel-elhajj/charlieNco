"use server";

import { z } from "zod";

import { sendBookingReceivedToClient, sendNewBookingNotificationToOwner } from "@/lib/email";
import { emailDataFromView, toBookingView, totalPriceCentsFor, utcNoonFromIso } from "@/lib/bookings.server";
import { checkCapacity, formatFullDatesFr } from "@/lib/capacity.server";
import { prisma } from "@/lib/prisma";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { SERVICES } from "@/data/services";

const STAY_SERVICE_IDS = SERVICES.filter((s) => s.kind === "stay").map((s) => s.id);
const EXTRA_SERVICE_IDS = SERVICES.filter((s) => s.kind === "extra").map((s) => s.id);

/** Les ids de service sont une liste fermée : aucune valeur arbitraire ne passe. */
const serviceId = (allowed: readonly string[], what: string) =>
  z.string().refine((id) => allowed.includes(id), {
    message: `Prestation inconnue (${what}).`,
  });

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.");

const weightField = z
  .string()
  .trim()
  .min(1)
  .transform((value) => Number.parseFloat(value.replace(",", ".")))
  .refine((value) => Number.isFinite(value) && value > 0, {
    message: "Poids du chien invalide.",
  });

const bookingRequestSchema = z
  .object({
    // Famille
    ownerName: z.string().trim().min(2).max(120),
    ownerEmail: z
      .string()
      .trim()
      .email("Adresse e-mail invalide.")
      .max(254)
      .transform((value) => value.toLowerCase()),
    phone: z.string().trim().min(6).max(30),
    address: z.string().trim().min(5).max(300),
    emergencyContactName: z.string().trim().min(2).max(120),
    emergencyContactPhone: z.string().trim().min(6).max(30),
    // Chien
    dogName: z.string().trim().min(1).max(80),
    breed: z.string().trim().min(1).max(120),
    weightKg: weightField,
    isNeutered: z.boolean(),
    sociabilityNotes: z.string().trim().max(2000).optional().or(z.literal("")),
    medicalNotes: z.string().trim().max(2000).optional().or(z.literal("")),
    kennelCoughIso: isoDate,
    rabiesIso: isoDate.optional().or(z.literal("")).optional(),
    // Séjour
    startIso: isoDate,
    endIso: isoDate,
    stayId: serviceId(STAY_SERVICE_IDS, "formule"),
    extraIds: z.array(serviceId(EXTRA_SERVICE_IDS, "option")).max(8),
    // Anti-robot
    turnstileToken: z.string().max(2048).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.endIso < value.startIso) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "La date de retour doit suivre la date d'arrivée.",
        path: ["endIso"],
      });
    }
  });

export type BookingRequestPayload = z.input<typeof bookingRequestSchema>;

/** Résultat générique : identique quel que soit le compte déjà existant (RGPD). */
export interface ActionFeedback {
  readonly ok: boolean;
  readonly message: string;
}

const GENERIC_SUCCESS =
  "Demande envoyée. Joséphine examine chaque demande et vous répond très vite — l'affaire est au poil.";
const GENERIC_ERROR =
  "La demande n'a pas pu être enregistrée. Vérifiez vos informations ou contactez-nous directement.";

function splitOwnerName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.split(/\s+/);
  const firstName = parts[0] ?? "";
  const lastName = parts.slice(1).join(" ") || firstName;
  return { firstName, lastName };
}

/**
 * Réservation publique : validation Zod, Turnstile, ressource de capacité
 * (4 chiens/jour, jours UTC), création Client (match RGPD par e-mail) +
 * Dog + Booking (PENDING), puis notifications e-mail APRÈS l'écriture DB.
 * Un échec d'e-mail n'annule jamais la réservation enregistrée.
 */
export async function submitBookingRequest(
  payload: BookingRequestPayload,
): Promise<ActionFeedback> {
  const parsed = bookingRequestSchema.safeParse(payload);
  if (!parsed.success) {
    console.warn("[booking] Formulaire invalide :", parsed.error.issues);
    return { ok: false, message: GENERIC_ERROR };
  }
  const data = parsed.data;

  const captcha = await verifyTurnstileToken(data.turnstileToken);
  if (!captcha.ok) {
    return { ok: false, message: captcha.message ?? GENERIC_ERROR };
  }

  // Date de fin inclusive : borne de capacité = endIso lui-même.
  const capacity = await checkCapacity(
    utcNoonFromIso(data.startIso),
    utcNoonFromIso(data.endIso),
  );
  if (!capacity.available) {
    return {
      ok: false,
      message: `Complet : la maison accueille au maximum ${capacity.maxCapacity} chiens par jour. Dates déjà pleines : ${formatFullDatesFr(capacity.fullDates)}. Choisissez d'autres dates.`,
    };
  }

  const totalPriceCents = totalPriceCentsFor(
    data.stayId,
    data.extraIds,
    data.startIso,
    data.endIso,
  );

  const { firstName, lastName } = splitOwnerName(data.ownerName);

  const bookingRow = await prisma.$transaction(async (tx) => {
    // RGPD : match sur l'e-mail normalisé ; aucune donnée existante ne sont
    // renvoyées à l'appelant, le message de succès est identique.
    let client = await tx.client.findUnique({ where: { email: data.ownerEmail } });
    if (!client) {
      client = await tx.client.create({
        data: {
          firstName,
          lastName,
          email: data.ownerEmail,
          phone: data.phone,
          address: data.address,
          emergencyContactName: data.emergencyContactName,
          emergencyContactPhone: data.emergencyContactPhone,
        },
      });
    }

    const dog = await tx.dog.create({
      data: {
        clientId: client.id,
        name: data.dogName,
        breed: data.breed,
        weightKg: data.weightKg,
        isNeutered: data.isNeutered,
        sociabilityNotes: data.sociabilityNotes || null,
        medicalNotes: data.medicalNotes || null,
        kennelCoughVaccineExpiry: utcNoonFromIso(data.kennelCoughIso),
        rabiesVaccineExpiry: data.rabiesIso ? utcNoonFromIso(data.rabiesIso) : null,
      },
    });

    return tx.booking.create({
      data: {
        dogId: dog.id,
        startDate: utcNoonFromIso(data.startIso),
        endDate: utcNoonFromIso(data.endIso),
        status: "PENDING",
        serviceId: data.stayId,
        addons: data.extraIds,
        totalPriceCents,
        notes: null,
      },
      include: { dog: { include: { client: true } } },
    });
  });

  const view = toBookingView(bookingRow);
  const emailBase = emailDataFromView(view);

  // Post-écriture : les e-mails partent après le succès DB, jamais l'inverse.
  const [ownerMail, clientMail] = await Promise.all([
    sendNewBookingNotificationToOwner(emailBase),
    sendBookingReceivedToClient(emailBase),
  ]);
  if (ownerMail.warned || clientMail.warned) {
    console.warn("[booking] Notification e-mail partiellement non envoyée.");
  }

  return { ok: true, message: GENERIC_SUCCESS };
}
