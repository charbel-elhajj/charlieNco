/** Shared display formatting. Keeps `Intl` out of the components. */

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

const shortFrDate = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** Currency formatter (fr-FR, EUR) used by the estimate and the invoice. */
export function formatEuro(value: number): string {
  return euro.format(value);
}

/** « 2025-09-11 » -> « jeudi 11 septembre 2025 ». */
export function formatLongFrDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** « 2025-09-11 » -> « 11/09/2025 ». */
export function formatShortFrDate(iso: string): string {
  return shortFrDate.format(new Date(`${iso}T00:00:00`));
}
