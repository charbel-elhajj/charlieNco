import type { BusinessProfile, NavLink } from "@/types";

/**
 * Single source of truth for brand + contact facts.
 * Values marked "À confirmer" are intentional placeholders: real values will be
 * supplied by Joséphine (or a future CMS/API layer) without touching the UI.
 */
export const BUSINESS: BusinessProfile = {
  legalName: "Charlie et Compagnie",
  founder: "Joséphine",
  mascot: "Charlie",
  breed: "bichon maltais",
  city: "Lachy",
  department: "Marne (51)",
  maxDogsPerDay: 4,
  email: "contact@charlie-et-compagnie.fr", // À confirmer
  phone: "03 00 00 00 00", // À confirmer
  siret: "000 000 000 00000", // À confirmer
  vatNumber: "FR 00 000000000", // À confirmer
  tagline: "La pension canine familiale, à la maison, jamais en cage.",
};

/**
 * Joséphine's official logo (transparent PNG, 1254×1254) — single source of
 * truth for the brand mark. Used full-size where the curved lettering stays
 * legible (hero stage).
 */
export const BRAND_LOGO_SRC = "/mascot/extended-logo.png";
/** Alt text for the full logo badge (the text lives inside the image). */
export const BRAND_LOGO_ALT =
  "Logo « L'Écho des Coussinets » : badge rond dessiné à la main, chien blanc et botanique, pension canine familiale.";
/** Hand-drawn head-only Charlie emblem (transparent PNG) for the small avatars: header logo and eligibility funnel. */
export const MASCOT_EMBLEM_SRC = "/mascot/charlie-head.png";

/**
 * Landing anchors plus the Phase 3 qualification funnel (`/eligibilite`).
 */
export const PRIMARY_NAV_LINKS: readonly NavLink[] = [
  { label: "L'esprit de famille", href: "/#esprit-de-famille" },
  { label: "Formules & prestations", href: "/#formules" },
  { label: "Vie à Lachy", href: "/#galerie" },
  { label: "Avis des familles", href: "/#avis" },
];

export const LEGAL_NAV_LINKS: readonly NavLink[] = [
  { label: "Mentions légales", href: "/mentions-legales" },
];

/**
 * Internal demo tooling (Phase 4): kept out of the public nav on purpose,
 * but listed in the footer sitemap so reviewers can find the mockup.
 */
export const INTERNAL_NAV_LINKS: readonly NavLink[] = [
  { label: "Espace interne", href: "/admin" },
];

export const HEADER_CTA = {
  label: "Vérifier la disponibilité",
  href: "/eligibilite", // Wired in Phase 3: the eligibility funnel gates the booking form.
} as const;

export const CAPACITY_NOTE = `Maximum ${BUSINESS.maxDogsPerDay} chiens en même temps, pour garder un vrai confort de vie.`;
