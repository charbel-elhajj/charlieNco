import { ChevronLeft, ChevronRight } from "lucide-react";
import { WEEKDAY_LABELS, countBookedOn, type CalendarDay } from "@/lib/capacity";
import { formatLongFrDate } from "@/lib/format";
import type { AdminBooking } from "@/types";

export interface CapacityCalendarProps {
  readonly weeks: readonly (readonly CalendarDay[])[];
  readonly bookings: readonly AdminBooking[];
  readonly maxDogsPerDay: number;
  readonly monthLabel: string;
  readonly year: number;
  readonly month: number;
  readonly selectedIso: string;
  readonly onSelect: (iso: string) => void;
  readonly onShiftMonth: (delta: number) => void;
}

/**
 * Readonly month grid: one cell per day showing how many of the maximum dogs
 * are booked. Selecting a day drives the « pensionnaires du jour » panel.
 */
export function CapacityCalendar({
  weeks,
  bookings,
  maxDogsPerDay,
  monthLabel,
  year,
  month,
  selectedIso,
  onSelect,
  onShiftMonth,
}: CapacityCalendarProps) {
  const firstVisible = weeks[0][0];
  const prevDisabled = firstVisible.inMonth;
  const now = new Date();
  const nextDisabled =
    year > now.getFullYear() ||
    (year === now.getFullYear() && month >= now.getMonth() + 1);

  return (
    <section aria-label={`Planning de capacité — ${monthLabel} ${year}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-bold tracking-tight text-brand capitalize">
          {monthLabel} {year}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Mois précédent"
            disabled={prevDisabled}
            onClick={() => onShiftMonth(-1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-solid border-fur-shade text-brand transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-5" aria-hidden focusable="false" />
          </button>
          <button
            type="button"
            aria-label="Mois suivant"
            disabled={nextDisabled}
            onClick={() => onShiftMonth(1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-solid border-fur-shade text-brand transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-5" aria-hidden focusable="false" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase tracking-wide text-muted">
        {WEEKDAY_LABELS.map((label, index) => (
          <span key={`${label}-${index}`} aria-hidden>
            {label}
          </span>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {weeks.flat().map((day) => {
          const count = countBookedOn(bookings, day.iso);
          const isSelected = day.iso === selectedIso;
          const label = `${formatLongFrDate(day.iso)} — ${count} chien${count > 1 ? "s" : ""} sur ${maxDogsPerDay}`;
          return (
            <button
              key={day.iso}
              type="button"
              disabled={!day.inMonth}
              aria-label={label}
              aria-pressed={isSelected}
              onClick={() => onSelect(day.iso)}
              className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-30 ${
                isSelected
                  ? "bg-brand text-cream"
                  : "bg-brand-soft/60 text-bark hover:bg-brand-soft"
              }`}
            >
              <span className="font-semibold">{day.dayNumber}</span>
              <span className="flex items-center gap-1" aria-hidden>
                {Array.from({ length: maxDogsPerDay }, (_, slot) => (
                  <span
                    key={slot}
                    className={`size-1.5 rounded-full ${
                      slot < count
                        ? isSelected
                          ? "bg-biscuit"
                          : "bg-terracotta"
                        : isSelected
                          ? "bg-cream/40"
                          : "bg-fur-shade"
                    }`}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
