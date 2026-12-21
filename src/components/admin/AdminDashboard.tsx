"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Inbox, PawPrint } from "lucide-react";

import { BookingCard } from "@/components/admin/BookingCard";
import { CapacityCalendar } from "@/components/admin/CapacityCalendar";
import { ManualBookingForm, type SelectableDog } from "@/components/admin/ManualBookingForm";
import { MAX_DAILY_CAPACITY, buildMonthWeeks, isBookedOn, toIsoDate } from "@/lib/capacity";
import { formatLongFrDate } from "@/lib/format";
import type { LiveBookingView } from "@/types";

export interface AdminDashboardProps {
  /** Toutes les réservations (avec dog + client), chargées côté serveur. */
  readonly bookings: readonly LiveBookingView[];
  /** Tous les chiens enregistrés, pour la réservation manuelle. */
  readonly dogs: readonly SelectableDog[];
}

/** Tableau de bord interne : planning de capacité, dossiers du jour, file d'attente. */
export function AdminDashboard({ bookings, dogs }: AdminDashboardProps) {
  const now = new Date();
  const todayIso = toIsoDate(now);
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [selectedIso, setSelectedIso] = useState(todayIso);

  const weeks = useMemo(
    () => buildMonthWeeks(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );

  const confirmed = bookings.filter((booking) => booking.status === "CONFIRMED");
  const pending = bookings.filter((booking) => booking.status === "PENDING");
  const dayBookings = confirmed.filter((booking) => isBookedOn(booking, selectedIso));

  const monthLabel = new Date(cursor.year, cursor.month - 1, 1).toLocaleDateString("fr-FR", {
    month: "long",
  });

  const shiftMonth = (delta: number) =>
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month - 1 + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() + 1 };
    });

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <CapacityCalendar
          weeks={weeks}
          bookings={confirmed}
          maxDogsPerDay={MAX_DAILY_CAPACITY}
          monthLabel={monthLabel}
          year={cursor.year}
          month={cursor.month}
          selectedIso={selectedIso}
          onSelect={setSelectedIso}
          onShiftMonth={shiftMonth}
        />

        <section
          aria-label={`Pensionnaires du ${selectedIso}`}
          className="flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 ring-fur-shade"
        >
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand">
              <CalendarDays className="size-5 shrink-0 text-terracotta" aria-hidden focusable="false" />
              <span className="capitalize">{formatLongFrDate(selectedIso)}</span>
            </h2>
            <p className="text-sm font-semibold text-muted">
              {dayBookings.length} / {MAX_DAILY_CAPACITY} chiens
            </p>
          </header>
          {dayBookings.length > 0 ? (
            <div className="flex flex-col gap-4">
              {dayBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm leading-6 text-muted">
              <PawPrint className="size-4 shrink-0" aria-hidden focusable="false" />
              Maison vide ce jour-là — idéale pour une grasse matinée.
            </p>
          )}
        </section>
      </div>

      <section aria-label="Demandes en attente" className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand">
          <Inbox className="size-5 shrink-0 text-terracotta" aria-hidden focusable="false" />
          Demandes en attente ({pending.length})
        </h2>
        {pending.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {pending.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-muted">
            Aucune demande en attente. Les nouvelles demandes arrivent ici et par e-mail.
          </p>
        )}
      </section>

      <section
        aria-label="Ajouter une réservation"
        className="rounded-3xl bg-card p-5 ring-1 ring-fur-shade"
      >
        <h2 className="text-lg font-bold tracking-tight text-brand">
          Réservation manuelle (téléphone)
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Enregistrer à la main une demande reçue par téléphone. Confirmer bloque la
          capacité : la maison reste limitée à {MAX_DAILY_CAPACITY} chiens par jour.
        </p>
        <div className="mt-4">
          <ManualBookingForm dogs={dogs} />
        </div>
      </section>
    </div>
  );
}
