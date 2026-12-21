"use server";

import { revalidatePath } from "next/cache";

import { SERVICES } from "@/data/services";
import { sendBookingStatusToClient } from "@/lib/email";
import { getStaffSession } from "@/lib/auth-session";
import {
  emailDataFromView,
  toBookingView,
  totalPriceCentsFor,
  utcNoonFromIso,
} from "@/lib/bookings.server";
import { checkCapacity, formatFullDatesFr } from "@/lib/capacity.server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

const STAY_SERVICE_IDS = SERVICES.filter((s) => s.kind === "stay").map((s) => s.id);
const EXTRA_SERVICE_IDS = SERVICES.filter((s) => s.kind === "extra").map((s) => s.id);

export interface ActionFeedback {
  readonly ok: boolean;
  readonly message: string;
}

const SESSION_EXPIRED: ActionFeedback = {
  ok: false,
  message: "Session expirée. Reconnectez-vous pour continuer.",
};

const ALREADY_HANDLED: ActionFeedback = {
  ok: false,
  message: "Demande déjà traitée ou introuvable — rafraîchissez la page.",
};

/** Message d'erreur complet pour une capacité saturée. */
function capacityMessage(result: Awaited<ReturnType<typeof checkCapacity>>): ActionFeedback {
  return {
    ok: false,
    message: `Capacité atteinte : ${formatFullDatesFr(result.fullDates)} — la maison est déjà pleine (${result.maxCapacity} chiens/jour maximum).`,
  };
}

/** true si l'erreur vient d'un conflit de sérialisation (écriture concurrente). */
function isSerializationConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034"
  );
}

/**
 * Confirmer une demande PENDING : la vérification de capacité et le passage à
 * CONFIRMED se font dans UNE transaction sérialisable (atomique) ; deux
 * confirmations concurrentes ne peuvent jamais dépasser les 4 chiens/jour.
 */
export async function confirmBooking(id: string): Promise<ActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  try {
    const row = await prisma.$transaction(
      async (tx) => {
        const current = await tx.booking.findUnique({
          where: { id },
          include: { dog: { include: { client: true } } },
        });
        if (!current || current.status !== "PENDING") return { kind: "skipped" as const };

        const capacity = await checkCapacity(current.startDate, current.endDate, {
          excludeBookingId: id,
          db: tx,
        });
        if (!capacity.available) {
          return { kind: "full" as const, capacity };
        }

        const updated = await tx.booking.update({
          where: { id },
          data: { status: "CONFIRMED" },
          include: { dog: { include: { client: true } } },
        });
        return { kind: "done" as const, row: updated };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    if (row.kind === "skipped") return ALREADY_HANDLED;
    if (row.kind === "full") return capacityMessage(row.capacity);

    const view = toBookingView(row.row);
    await sendBookingStatusToClient("CONFIRMED", emailDataFromView(view));
    revalidatePath("/admin");
    return { ok: true, message: `Séjour de ${view.dog.name} confirmé. Bonne garde !` };
  } catch (error) {
    if (isSerializationConflict(error)) {
      return {
        ok: false,
        message: "Le planning vient d'être modifié ailleurs. Réessayez.",
      };
    }
    throw error;
  }
}

/** Refuser une demande PENDING (passe à REJECTED) — le client est informé. */
export async function rejectBooking(id: string): Promise<ActionFeedback> {
  return transitionBooking(id, "PENDING", "REJECTED", "Demande refusée. Le client est informé par e-mail.");
}

/** Annuler un séjour confirmé (libère la capacité à partir de maintenant). */
export async function cancelBooking(id: string): Promise<ActionFeedback> {
  return transitionBooking(id, "CONFIRMED", "CANCELLED", "Séjour annulé — la capacité est libérée.");
}

async function transitionBooking(
  id: string,
  from: "PENDING" | "CONFIRMED",
  to: "REJECTED" | "CANCELLED",
  successMessage: string,
): Promise<ActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  // updateMany avec filtre sur le statut courant : pas de double transition.
  const updated = await prisma.booking.updateMany({
    where: { id, status: from },
    data: { status: to },
  });
  if (updated.count === 0) return ALREADY_HANDLED;

  const row = await prisma.booking.findUniqueOrThrow({
    where: { id },
    include: { dog: { include: { client: true } } },
  });
  const view = toBookingView(row);
  await sendBookingStatusToClient(
    to === "REJECTED" ? "REJECTED" : "CANCELLED",
    emailDataFromView(view),
  );
  revalidatePath("/admin");
  return { ok: true, message: successMessage };
}

export interface ManualBookingPayload {
  readonly dogId: string;
  readonly startIso: string;
  readonly endIso: string;
  readonly stayId: string;
  readonly extraIds: readonly string[];
  readonly confirmNow: boolean;
  readonly notes: string;
}

/** Réservation manuelle depuis /admin (demande téléphonique de Joséphine). */
export async function createManualBooking(
  payload: ManualBookingPayload,
): Promise<ActionFeedback> {
  if (!(await getStaffSession())) return SESSION_EXPIRED;

  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (
    !isoPattern.test(payload.startIso) ||
    !isoPattern.test(payload.endIso) ||
    payload.endIso < payload.startIso ||
    !STAY_SERVICE_IDS.includes(payload.stayId) ||
    payload.extraIds.some((id) => !EXTRA_SERVICE_IDS.includes(id))
  ) {
    return { ok: false, message: "Formulaire incomplet ou invalide." };
  }

  const dog = await prisma.dog.findUnique({ where: { id: payload.dogId } });
  if (!dog) return { ok: false, message: "Pensionnaire introuvable." };

  const totalPriceCents = totalPriceCentsFor(
    payload.stayId,
    payload.extraIds,
    payload.startIso,
    payload.endIso,
  );

  const startDate = utcNoonFromIso(payload.startIso);
  const endDate = utcNoonFromIso(payload.endIso);
  const status = payload.confirmNow ? "CONFIRMED" : "PENDING";

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        if (status === "CONFIRMED") {
          const capacity = await checkCapacity(startDate, endDate, { db: tx });
          if (!capacity.available) return { kind: "full" as const, capacity };
        }
        const booking = await tx.booking.create({
          data: {
            dogId: payload.dogId,
            startDate,
            endDate,
            status,
            serviceId: payload.stayId,
            addons: [...payload.extraIds],
            totalPriceCents,
            notes: payload.notes.trim() || null,
          },
          include: { dog: { include: { client: true } } },
        });
        return { kind: "done" as const, booking };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    if (created.kind === "full") {
      return capacityMessage(created.capacity);
    }

    const view = toBookingView(created.booking);
    if (view.status === "CONFIRMED") {
      const mail = await sendBookingStatusToClient("CONFIRMED", emailDataFromView(view));
      if (mail.warned) console.warn("[admin] Confirmation e-mail client non envoyée.");
    }

    revalidatePath("/admin");
    return {
      ok: true,
      message:
        view.status === "CONFIRMED"
          ? `Séjour de ${view.dog.name} réservé et confirmé.`
          : `Demande enregistrée pour ${view.dog.name}, en attente de validation.`,
    };
  } catch (error) {
    if (isSerializationConflict(error)) {
      return {
        ok: false,
        message: "Le planning vient d'être modifié ailleurs. Réessayez.",
      };
    }
    throw error;
  }
}
