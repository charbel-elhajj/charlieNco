import { BUSINESS } from "@/data/site";
import type { StayRange } from "@/types";

/** Capacité stricte de la maison (source de vérité unique : `BUSINESS`). */
export const MAX_DAILY_CAPACITY = BUSINESS.maxDogsPerDay;

/** French weekday labels, Monday-first, matching the calendar grid. */
export const WEEKDAY_LABELS = [
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
  "dimanche",
] as const;

/** A single calendar cell: the day plus enough metadata to style it. */
export interface CalendarDay {
  /** ISO date key, « yyyy-mm-dd ». */
  readonly iso: string;
  readonly dayNumber: number;
  /** False for the padding days inherited from the previous/next month. */
  readonly inMonth: boolean;
}

export function toIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year as number, (month as number) - 1, day as number);
}

/**
 * Build the full week grid (complete weeks, Monday-first) covering a month.
 * Days before/after the month are included but flagged via `inMonth`.
 */
export function buildMonthWeeks(year: number, month: number): CalendarDay[][] {
  const firstOfMonth = new Date(year, month - 1, 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(1 - ((firstOfMonth.getDay() + 6) % 7)); // back to Monday

  const weeks: CalendarDay[][] = [];
  const cursor = new Date(gridStart);

  // Arrêt dès que le mois est entièrement couvert (jamais de semaine vide).
  while (cursor < firstOfMonth || cursor.getMonth() === month - 1 || weeks.length === 0) {
    const week: CalendarDay[] = [];
    for (let day = 0; day < 7; day += 1) {
      week.push({
        iso: toIsoDate(cursor),
        dayNumber: cursor.getDate(),
        inMonth: cursor.getMonth() === month - 1,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
    if (cursor.getMonth() !== month - 1) break;
    if (weeks.length >= 6) break;
  }

  return weeks;
}

/** A stay occupies « iso » because both bound dates are inclusive. */
export function isBookedOn(booking: StayRange, iso: string): boolean {
  return booking.startIso <= iso && iso <= booking.endIso;
}

/** How many stays occupy a given day (inclusive range). */
export function countBookedOn(
  bookings: readonly StayRange[],
  iso: string,
): number {
  let count = 0;
  for (const booking of bookings) {
    if (isBookedOn(booking, iso)) count += 1;
  }
  return count;
}

/** Pure filter helper: every stay overlapping the [startIso, endIso] range. */
export function staysInRange<T extends StayRange>(
  bookings: readonly T[],
  startIso: string,
  endIso: string,
): T[] {
  return bookings.filter(
    (booking) => booking.startIso <= endIso && booking.endIso >= startIso,
  );
}
