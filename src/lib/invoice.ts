import { SERVICES } from "@/data/services";
import { billableUnits } from "@/lib/quote";
import type { AdminBooking } from "@/types";

/**
 * Invoice math for the « facturation électronique » preview. Prices in the
 * catalog are treated as net (HT); the standard French VAT for services is
 * applied on top, exactly like a Factur-X structured line would carry.
 */

/** Standard French VAT rate on services: 20 %. */
export const VAT_RATE = 0.2;

/** Rounded to cents so HT + TVA always equals TTC exactly. */
function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface InvoiceLine {
  readonly id: string;
  readonly description: string;
  /** Net unit price in euros. */
  readonly unitPriceHt: number;
  readonly unitLabel: string;
  readonly units: number;
  readonly lineTotalHt: number;
}

export interface InvoiceAmounts {
  readonly totalHt: number;
  readonly vatAmount: number;
  readonly totalTtc: number;
}

/** One structured line per rented formula or extra. Unknown ids return []. */
export function buildInvoiceLines(booking: AdminBooking): InvoiceLine[] {
  const ids = [booking.stayServiceId, ...booking.extraServiceIds];
  return ids.flatMap((id) => {
    const item = SERVICES.find((service) => service.id === id);
    if (!item) return [];
    const units = billableUnits(item, booking.startIso, booking.endIso) ?? 1;
    return [
      {
        id: item.id,
        description: item.name,
        unitPriceHt: item.price,
        unitLabel: item.priceUnit,
        units,
        lineTotalHt: roundToCents(item.price * units),
      },
    ];
  });
}

/** HT / TVA / TTC totals for the mocked Factur-X preview. */
export function computeAmounts(lines: readonly InvoiceLine[]): InvoiceAmounts {
  const totalHt = roundToCents(
    lines.reduce((sum, line) => sum + line.lineTotalHt, 0),
  );
  const vatAmount = roundToCents(totalHt * VAT_RATE);
  return { totalHt, vatAmount, totalTtc: roundToCents(totalHt + vatAmount) };
}
