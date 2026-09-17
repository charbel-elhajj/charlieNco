import type { AdminBooking } from "@/types";

/**
 * Capacity math for the admin calendar. Pure helpers only: the dashboard
 * component just maps the results onto buttons and dots.
 */

/** Monday-first weekday short labels for the calendar header row. */
export const WEEKDAY_LABELS = ["L", "M", "M", "J", "V", "S", "D"] as const;

/** One calendar cell: always rendered, inactive when outside the shown month. */
export interface CalendarDay {
  readonly iso: string;
  readonly dayNumber: number;
  readonly inMonth: boolean;
}

/** Local midnight Date from an ISO « yyyy-mm-dd » value. */
export function fromIsoDate(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

/** Local Date -> ISO « yyyy-mm-dd » (locale-safe, lexicographically comparable). */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** A dog counts as present on every day between start and end, inclusive. */
export function isBookedOn(booking: AdminBooking, iso: string): boolean {
  return booking.startIso <= iso && iso <= booking.endIso;
}

/** How many of the maximum dogs are booked on a given ISO day. */
export function countBookedOn(
  bookings: readonly AdminBooking[],
  iso: string,
): number {
  return bookings.filter((booking) => isBookedOn(booking, iso)).length;
}

/** Stays overlapping month `month` (1-12) of `year`, for the side panel. */
export function bookingsInMonth(
  bookings: readonly AdminBooking[],
  year: number,
  month: number,
): AdminBooking[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return bookings.filter((booking) => {
    const startPrefix = booking.startIso.slice(0, 7);
    const endPrefix = booking.endIso.slice(0, 7);
    return startPrefix === prefix || endPrefix === prefix || (startPrefix < prefix && endPrefix > prefix);
  });
}

/** Six weeks (42 cells) covering the month, Monday-first, for a stable grid. */
export function buildMonthWeeks(year: number, month: number): CalendarDay[][] {
  const firstOfMonth = new Date(year, month - 1, 1);
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7; // Monday = 0.
  const cursor = new Date(firstOfMonth);
  cursor.setDate(cursor.getDate() - leadingBlanks);

  const weeks: CalendarDay[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const days: CalendarDay[] = [];
    for (let day = 0; day < 7; day += 1) {
      days.push({
        iso: toIsoDate(cursor),
        dayNumber: cursor.getDate(),
        inMonth: cursor.getMonth() === month - 1,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(days);
  }
  return weeks;
}
