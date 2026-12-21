import "server-only";

import { SERVICES } from "@/data/services";
import { buildQuote } from "@/lib/quote";
import type { BookingEmailData } from "@/lib/email";
import { Prisma } from "@/generated/prisma/client";
import type { LiveBookingView, LiveDogView, LiveOwnerView } from "@/types";

/**
 * Les dates de séjour sont stockées à MIDI (12:00 UTC) : la clé de jour UTC
 * (`toISOString().slice(0,10)`, voir capacity.server.ts) reste ainsi stable
 * quelle que soit l'heure d'arrivée de l'écriture. Inversement, on relit
 * toujours en tranchant à la clé de jour UTC.
 */
export function utcNoonFromIso(iso: string): Date {
  return new Date(`${iso}T12:00:00.000Z`);
}

export function isoFromUtc(instant: Date): string {
  return instant.toISOString().slice(0, 10);
}

/** Libellé lisible d'un service (id de `src/data/services.ts`). */
export function serviceName(id: string): string {
  return SERVICES.find((service) => service.id === id)?.name ?? "Prestation inconnue";
}

/** Âge lisible approximatif (« 3 ans ») calculé depuis la date de naissance. */
function ageLabelFrom(birthDate: Date | null): string | null {
  if (!birthDate) return null;
  const years = Math.floor(
    (Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );
  return years < 1 ? "moins d'un an" : `${years} an${years > 1 ? "s" : ""}`;
}

/** Row Prisma `booking` avec `dog` + `dog.client` inclus. */
export type BookingRow = Prisma.BookingGetPayload<{
  include: { dog: { include: { client: true } } };
}>;

/** Conversion Prisma → objet sérialisable pour les composants clients. */
export function toBookingView(row: BookingRow): LiveBookingView {
  const extras = Array.isArray(row.addons)
    ? (row.addons as unknown[]).filter(
        (value): value is string => typeof value === "string",
      )
    : [];
  const dog: LiveDogView = {
    id: row.dog.id,
    name: row.dog.name,
    breed: row.dog.breed,
    weightKg: row.dog.weightKg,
    ageLabel: ageLabelFrom(row.dog.birthDate),
    isNeutered: row.dog.isNeutered,
    sociabilityNotes: row.dog.sociabilityNotes ?? "",
    medicalNotes: row.dog.medicalNotes ?? "",
    kennelCoughIso: isoFromUtc(row.dog.kennelCoughVaccineExpiry),
    rabiesIso: row.dog.rabiesVaccineExpiry ? isoFromUtc(row.dog.rabiesVaccineExpiry) : null,
  };
  const owner: LiveOwnerView = {
    name: `${row.dog.client.firstName} ${row.dog.client.lastName}`.trim(),
    email: row.dog.client.email,
    phone: row.dog.client.phone,
    address: row.dog.client.address,
    emergencyName: row.dog.client.emergencyContactName,
    emergencyPhone: row.dog.client.emergencyContactPhone,
  };
  return {
    id: row.id,
    status: row.status,
    startIso: isoFromUtc(row.startDate),
    endIso: isoFromUtc(row.endDate),
    stayServiceId: row.serviceId,
    stayLabel: serviceName(row.serviceId),
    extraServiceIds: extras,
    totalPriceCents: row.totalPriceCents,
    notes: row.notes ?? "",
    dog,
    owner,
  };
}

/** Total serveur (centimes) recalculé depuis les sources de prix réelles. */
export function totalPriceCentsFor(
  stayId: string,
  extraIds: readonly string[],
  startIso: string,
  endIso: string,
): number {
  const quote = buildQuote(stayId, extraIds, startIso, endIso);
  if (!quote) {
    throw new Error("Période de séjour invalide pour le chiffrage serveur.");
  }
  return Math.round(quote.total * 100);
}

/** Synthèse lisible utilisée par les templates e-mail. */
export function emailDataFromView(view: LiveBookingView): BookingEmailData {
  return {
    reference: view.id,
    clientName: view.owner.name,
    clientEmail: view.owner.email,
    dogName: view.dog.name,
    breed: view.dog.breed,
    startIso: view.startIso,
    endIso: view.endIso,
    stayLabel: view.stayLabel,
    addonLabels: view.extraServiceIds.map((id) => serviceName(id)),
    totalEuro: view.totalPriceCents / 100,
    notes: view.notes,
  };
}
