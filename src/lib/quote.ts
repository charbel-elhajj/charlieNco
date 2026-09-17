import { SERVICES } from "@/data/services";
import type { ServiceItem } from "@/types";

const MS_PER_DAY = 86_400_000;

/** One priced line of the live estimate (a formula or an à la carte extra). */
export interface QuoteLine {
  readonly item: ServiceItem;
  /** Multiplied against `item.price`; always 1 for per-visit items. */
  readonly units: number;
  readonly lineTotal: number;
}

export interface Quote {
  readonly lines: readonly QuoteLine[];
  readonly total: number;
}

/** Parses an `<input type="date">` value into a local-midnight Date, or null. */
export function parseIsoDate(value: string): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Whole days between two ISO dates; null when either date is missing or invalid. */
function diffInDays(start: string, end: string): number | null {
  const startDate = parseIsoDate(start);
  const endDate = parseIsoDate(end);
  if (!startDate || !endDate) return null;
  return Math.round((endDate.getTime() - startDate.getTime()) / MS_PER_DAY);
}

/**
 * Units billed for one item over the range. `null` means the range is still
 * incomplete or invalid, so the caller must hide the estimate (never guess).
 */
export function billableUnits(
  item: ServiceItem,
  start: string,
  end: string,
): number | null {
  if (item.billingUnit === "per-visit") return 1;
  const days = diffInDays(start, end);
  if (days === null || days < 0) return null;
  return item.billingUnit === "per-night" ? days : days + 1;
}

/**
 * Live estimate for the booking form: stay formula (radio, exclusive) plus
 * selected extras. Returns null while the date range is not usable.
 */
export function buildQuote(
  stayId: string,
  extraIds: readonly string[],
  start: string,
  end: string,
): Quote | null {
  const lines: QuoteLine[] = [];
  for (const id of [stayId, ...extraIds]) {
    const item = SERVICES.find((service) => service.id === id);
    if (!item) return null;
    const units = billableUnits(item, start, end);
    if (units === null) return null;
    lines.push({ item, units, lineTotal: item.price * units });
  }
  return { lines, total: lines.reduce((sum, line) => sum + line.lineTotal, 0) };
}
