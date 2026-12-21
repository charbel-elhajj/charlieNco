import "server-only";

import { prisma } from "@/lib/prisma";
import { PrismaClient } from "@/generated/prisma/client";
import { MAX_DAILY_CAPACITY } from "@/lib/capacity";

export { MAX_DAILY_CAPACITY };

/** Rend des clés de jours ISO pleines en texte français lisible. */
export function formatFullDatesFr(dates: readonly string[]): string {
  return dates
    .map((iso) => new Date(`${iso}T12:00:00Z`))
    .map((date) =>
      date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }),
    )
    .join(", ");
}

/**
 * Client Prisma complet ou client de transaction (`prisma.$transaction(async (tx) => …)`),
 * pour que la confirmation d'une réservation puisse vérifier la capacité atomiquement.
 */
export type PrismaClientOrTx = Pick<PrismaClient, "booking">;

export interface CapacityResult {
  /** true uniquement si chaque jour de la période compte < MAX_DAILY_CAPACITY chiens. */
  readonly available: boolean;
  readonly maxCapacity: number;
  readonly dailyCounts: ReadonlyArray<{ date: string; count: number }>;
  readonly fullDates: readonly string[];
}

/**
 * Clé de jour UTC « yyyy-mm-dd ». Les dates sont stockées en Postgres (TIMESTAMP
 * normalisé en UTC par le driver) : on raisonne exclusivement en jours UTC ici,
 * jamais en heure locale du serveur, pour éviter tout décalage d'une journée.
 */
function utcDayKey(instant: Date): string {
  return instant.toISOString().slice(0, 10);
}

/** Clés UTC de chaque jour calendaire entre deux instants, bornes incluses. */
function utcDayKeysBetween(start: Date, end: Date): string[] {
  const startKey = utcDayKey(start);
  const endKey = utcDayKey(end);
  const [year, month, day] = startKey.split("-").map(Number);
  const keys: string[] = [];
  let cursor = Date.UTC(year, month - 1, day);
  let key = new Date(cursor).toISOString().slice(0, 10);
  // Comparaison lexicographique sûre : les clés sont ISO (YYYY-MM-DD).
  while (key <= endKey && keys.length < 36_600) {
    keys.push(key);
    cursor += 24 * 60 * 60 * 1000;
    key = new Date(cursor).toISOString().slice(0, 10);
  }
  return keys;
}

/**
 * Vérifie si une période de réservation respecte la capacité journalière de
 * 4 chiens : pour chaque jour calendaire UTC de [startDate, endDate], compte
 * les réservations CONFIRMED qui chevauchent ce jour. `excludeBookingId`
 * permet d'ignorer une réservation existante lors d'une modification.
 */
export async function checkCapacity(
  startDate: Date,
  endDate: Date,
  options?: { excludeBookingId?: string; db?: PrismaClientOrTx },
): Promise<CapacityResult> {
  const db = options?.db ?? prisma;

  const stays = await db.booking.findMany({
    where: {
      status: "CONFIRMED",
      startDate: { lte: endDate },
      endDate: { gte: startDate },
      ...(options?.excludeBookingId
        ? { id: { not: options.excludeBookingId } }
        : {}),
    },
    select: { startDate: true, endDate: true },
  });

  const rangeKeys = utcDayKeysBetween(startDate, endDate);
  const counts = new Map<string, number>(rangeKeys.map((iso) => [iso, 0]));

  for (const stay of stays) {
    const fromKey = utcDayKey(stay.startDate);
    const toKey = utcDayKey(stay.endDate);
    for (const iso of rangeKeys) {
      if (fromKey <= iso && iso <= toKey) {
        counts.set(iso, (counts.get(iso) ?? 0) + 1);
      }
    }
  }

  const dailyCounts = rangeKeys.map((date) => ({
    date,
    count: counts.get(date) ?? 0,
  }));
  const fullDates = dailyCounts
    .filter((day) => day.count >= MAX_DAILY_CAPACITY)
    .map((day) => day.date);

  return {
    available: fullDates.length === 0,
    maxCapacity: MAX_DAILY_CAPACITY,
    dailyCounts,
    fullDates,
  };
}
