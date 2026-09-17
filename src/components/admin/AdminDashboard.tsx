"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Receipt } from "lucide-react";
import { CapacityCalendar } from "@/components/admin/CapacityCalendar";
import { BoarderCard } from "@/components/admin/BoarderCard";
import { InvoicePreview } from "@/components/admin/InvoicePreview";
import { Button } from "@/components/ui/Button";
import { SERVICES } from "@/data/services";
import { DEMO_FOCUS_ISO, DEMO_MONTH, DEMO_YEAR, MOCK_BOOKINGS } from "@/data/mock-bookings";
import { buildMonthWeeks, countBookedOn, isBookedOn } from "@/lib/capacity";
import { formatLongFrDate, formatShortFrDate } from "@/lib/format";
import { BUSINESS } from "@/data/site";
import type { AdminModalView } from "@/types";

interface ActiveModal {
  readonly bookingId: string;
  readonly view: AdminModalView;
}

function stayName(bookingId: string): string {
  return SERVICES.find((service) => service.id === bookingId)?.name ?? "Formule inconnue";
}

/**
 * Internal demo dashboard: capacity calendar (hard cap of
 * BUSINESS.maxDogsPerDay dogs per day), fiche pensionnaire and Factur-X
 * invoice previews. Read-only mock — nothing here calls a backend.
 */
export function AdminDashboard() {
  const [cursor, setCursor] = useState({ year: DEMO_YEAR, month: DEMO_MONTH });
  const [selectedIso, setSelectedIso] = useState(DEMO_FOCUS_ISO);
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);

  const weeks = useMemo(
    () => buildMonthWeeks(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );
  const monthLabel = new Date(cursor.year, cursor.month - 1, 1).toLocaleDateString("fr-FR", {
    month: "long",
  });

  const dayBookings = MOCK_BOOKINGS.filter((booking) => isBookedOn(booking, selectedIso));
  const dayCount = countBookedOn(MOCK_BOOKINGS, selectedIso);
  const activeBooking = MOCK_BOOKINGS.find((booking) => booking.id === activeModal?.bookingId);

  function shiftMonth(delta: number) {
    setCursor(({ year, month }) => {
      const next = new Date(year, month - 1 + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() + 1 };
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <CapacityCalendar
        weeks={weeks}
        bookings={MOCK_BOOKINGS}
        maxDogsPerDay={BUSINESS.maxDogsPerDay}
        monthLabel={monthLabel}
        year={cursor.year}
        month={cursor.month}
        selectedIso={selectedIso}
        onSelect={setSelectedIso}
        onShiftMonth={shiftMonth}
      />

      <section aria-label={`Pensionnaires du ${selectedIso}`} className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold capitalize tracking-tight text-brand">
            {formatLongFrDate(selectedIso)}
          </h2>
          <p className="mt-1 text-sm text-muted" role="status">
            {dayCount === BUSINESS.maxDogsPerDay
              ? `Complet — ${dayCount}/${BUSINESS.maxDogsPerDay}, on ne prend plus personne, même pour vous.`
              : `${dayCount}/${BUSINESS.maxDogsPerDay} chien${dayCount > 1 ? "s" : ""} à la maison ce jour-là.`}
          </p>
        </div>

        {dayBookings.length === 0 ? (
          <p className="rounded-3xl bg-card p-6 text-sm leading-6 text-muted ring-1 ring-fur-shade">
            Aucun pensionnaire prévu ce jour-là. La maison est silencieuse, Charlie snooze.
          </p>
        ) : (
          dayBookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-fur-shade"
            >
              <h3 className="text-base font-bold text-bark">
                {booking.dog.name}
                <span className="ml-2 text-sm font-medium text-muted">
                  {booking.dog.breed}
                </span>
              </h3>
              <p className="mt-1 text-sm text-muted">
                {stayName(booking.stayServiceId)} — du {formatShortFrDate(booking.startIso)} au{" "}
                {formatShortFrDate(booking.endIso)}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                Famille : {booking.owner.name} ({booking.owner.city})
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  aria-label={`Voir la fiche pensionnaire de ${booking.dog.name}`}
                  onClick={() => setActiveModal({ bookingId: booking.id, view: "fiche" })}
                >
                  <ClipboardList className="size-4" aria-hidden focusable="false" />
                  Fiche pensionnaire
                </Button>
                <Button
                  variant="secondary"
                  aria-label={`Voir la facture ${booking.invoiceNumber} pour ${booking.dog.name}`}
                  onClick={() => setActiveModal({ bookingId: booking.id, view: "facture" })}
                >
                  <Receipt className="size-4" aria-hidden focusable="false" />
                  Facture (aperçu)
                </Button>
              </div>
            </article>
          ))
        )}
      </section>

      {activeModal && activeBooking ? (
        activeModal.view === "fiche" ? (
          <BoarderCard
            booking={activeBooking}
            onClose={() => setActiveModal(null)}
          />
        ) : (
          <InvoicePreview
            booking={activeBooking}
            onClose={() => setActiveModal(null)}
          />
        )
      ) : null}
    </div>
  );
}
