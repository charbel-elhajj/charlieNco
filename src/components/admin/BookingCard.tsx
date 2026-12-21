"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  Check,
  LoaderCircle,
  Phone,
  ShieldCheck,
  Siren,
  X,
} from "lucide-react";

import { cancelBooking, confirmBooking, rejectBooking } from "@/actions/admin-bookings";
import { formatLongFrDate, formatShortFrDate } from "@/lib/format";
import { SERVICES } from "@/data/services";
import type { LiveBookingView } from "@/types";

/** Un vaccin est jugé « bientôt expiré » s'il le devient sous 30 jours. */
const VACCINE_SOON_DAYS = 30;

function vaccineState(validUntilIso: string, todayIso: string): "expired" | "soon" | "ok" {
  if (validUntilIso < todayIso) return "expired";
  const expiry = new Date(`${validUntilIso}T12:00:00Z`).getTime();
  const soonLimit = new Date(`${todayIso}T12:00:00Z`).getTime() + VACCINE_SOON_DAYS * 86_400_000;
  return expiry <= soonLimit ? "soon" : "ok";
}

export interface BookingCardProps {
  readonly booking: LiveBookingView;
}

/**
 * Fiche pensionnaire réelle : santé (vaccins avec alertes), habitudes,
 * coordonnées de la famille et contact d'urgence, plus les actions de statut.
 */
export function BookingCard({ booking }: BookingCardProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const todayIso = new Date().toISOString().slice(0, 10);

  function run(action: () => Promise<{ ok: boolean; message: string }>) {
    startTransition(async () => {
      const result = await action();
      setFeedback(result.message);
    });
  }

  const kennelState = vaccineState(booking.dog.kennelCoughIso, todayIso);
  const rabiesState = booking.dog.rabiesIso ? vaccineState(booking.dog.rabiesIso, todayIso) : null;

  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-card p-5 ring-1 ring-fur-shade">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold tracking-tight text-brand">{booking.dog.name}</h3>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {booking.status === "PENDING" ? "En attente" : booking.status === "CONFIRMED" ? "Confirmé" : booking.status === "REJECTED" ? "Refusé" : "Annulé"}
        </p>
      </header>

      <dl className="grid gap-1.5 text-sm sm:grid-cols-2">
        <p>
          <span className="font-semibold text-bark">Race : </span>
          {booking.dog.breed}
        </p>
        <p>
          <span className="font-semibold text-bark">Poids : </span>
          {booking.dog.weightKg} kg
        </p>
        <p>
          <span className="font-semibold text-bark">Âge : </span>
          {booking.dog.ageLabel ?? "non renseigné"}
        </p>
        <p>
          <span className="font-semibold text-bark">Stérilisé(e) : </span>
          {booking.dog.isNeutered ? "oui" : "non"}
        </p>
        <p>
          <span className="font-semibold text-bark">Arrivée : </span>
          {formatLongFrDate(booking.startIso)}
        </p>
        <p>
          <span className="font-semibold text-bark">Retour : </span>
          {formatLongFrDate(booking.endIso)}
        </p>
      </dl>

      <section aria-label="Vaccins" className="rounded-2xl bg-cream p-4 ring-1 ring-fur-shade">
        <h4 className="flex items-center gap-2 text-sm font-bold text-bark">
          <ShieldCheck className="size-4 shrink-0 text-terracotta" aria-hidden focusable="false" />
          Vaccins
        </h4>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-6 text-muted">
          <li className="flex items-baseline justify-between gap-3">
            <span>Toux du chenil</span>
            <span className={`shrink-0 font-semibold ${kennelState === "expired" ? "text-terracotta" : kennelState === "soon" ? "text-biscuit" : "text-brand"}`}>
              {kennelState === "expired" ? "expiré le " : "jusqu'au "}
              {formatShortFrDate(booking.dog.kennelCoughIso)}
            </span>
          </li>
          <li className="flex items-baseline justify-between gap-3">
            <span>Rage</span>
            <span className={`shrink-0 font-semibold ${rabiesState === "expired" ? "text-terracotta" : rabiesState === "soon" ? "text-biscuit" : "text-brand"}`}>
              {booking.dog.rabiesIso ? `${rabiesState === "expired" ? "expiré le " : "jusqu'au "}${formatShortFrDate(booking.dog.rabiesIso)}` : "non renseigné"}
            </span>
          </li>
        </ul>
        {kennelState === "expired" || kennelState === "soon" ? (
          <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-terracotta">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden focusable="false" />
            Vaccin toux du chenil à renouveler — condition d&apos;admission.
          </p>
        ) : null}
      </section>

      {booking.dog.sociabilityNotes ? (
        <p className="text-sm leading-6 text-muted">
          <span className="font-semibold text-bark">Habitudes : </span>
          {booking.dog.sociabilityNotes}
        </p>
      ) : null}
      {booking.dog.medicalNotes ? (
        <p className="text-sm leading-6 text-muted">
          <span className="font-semibold text-bark">Santé : </span>
          {booking.dog.medicalNotes}
        </p>
      ) : null}

      <section aria-label="Famille" className="flex flex-col gap-1 text-sm leading-6 text-muted">
        <p className="flex items-center gap-2">
          <Phone className="size-3.5 shrink-0 text-brand" aria-hidden focusable="false" />
          <span className="font-semibold text-bark">{booking.owner.name}</span>
          <span>({booking.owner.email})</span>
        </p>
        <p className="flex items-center gap-2">
          <Siren className="size-3.5 shrink-0 text-terracotta" aria-hidden focusable="false" />
          Urgence : <span className="font-semibold text-bark">{booking.owner.emergencyName}</span>
          <span>{booking.owner.emergencyPhone}</span>
        </p>
      </section>

      <p className="text-sm text-bark">
        <span className="font-semibold">{booking.stayLabel}</span>
        {booking.extraServiceIds.length > 0 ? (
          <>
            {" + "}
            {booking.extraServiceIds
              .map((id) => SERVICES.find((service) => service.id === id)?.name ?? id)
              .join(", ")}
          </>
        ) : null}
        {" — "}
        <strong>{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(booking.totalPriceCents / 100)}</strong>
      </p>
      {booking.notes ? <p className="text-sm italic leading-6 text-muted">{booking.notes}</p> : null}

      <footer className="flex flex-wrap items-center gap-2">
        {booking.status === "PENDING" ? (
          <>
            <button
              type="button"
              disabled={isPending}
              onClick={() => run(() => confirmBooking(booking.id))}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-brand/90 disabled:opacity-50"
            >
              <Check className="size-4" aria-hidden focusable="false" />
              Confirmer
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => run(() => rejectBooking(booking.id))}
              className="inline-flex items-center gap-1.5 rounded-full border border-solid border-fur-shade px-4 py-2 text-sm font-semibold text-terracotta transition-colors hover:bg-cream disabled:opacity-50"
            >
              <X className="size-4" aria-hidden focusable="false" />
              Refuser
            </button>
          </>
        ) : null}
        {booking.status === "CONFIRMED" ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => cancelBooking(booking.id))}
            className="inline-flex items-center gap-1.5 rounded-full border border-solid border-fur-shade px-4 py-2 text-sm font-semibold text-terracotta transition-colors hover:bg-cream disabled:opacity-50"
          >
            <X className="size-4" aria-hidden focusable="false" />
            Annuler le séjour
          </button>
        ) : null}
        {isPending ? <LoaderCircle className="size-4 animate-spin text-muted" aria-hidden focusable="false" /> : null}
        {isPending ? <span className="sr-only">Action en cours</span> : null}
      </footer>

      {feedback ? (
        <p role="status" className="text-sm font-medium text-brand">
          {feedback}
        </p>
      ) : null}
    </article>
  );
}

