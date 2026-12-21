/**
 * Shared TypeScript schemas. Mock data files in `src/data` are the only
 * consumers today; the shapes are stable enough to be reused by future
 * server actions / API routes without any UI rewrite.
 */

export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export interface BusinessProfile {
  readonly legalName: string;
  readonly founder: string;
  readonly mascot: string;
  readonly breed: string;
  readonly city: string;
  readonly department: string;
  /** Strict capacity cap, a hard business rule (not a marketing number). */
  readonly maxDogsPerDay: number;
  readonly email: string;
  readonly phone: string;
  /** Placeholder until Joséphine provides the real registration numbers. */
  readonly siret: string;
  readonly vatNumber: string;
  /** Written around the farm; used by hero + about copy. */
  readonly tagline: string;
}

/** Literal union so a missing icon mapping is a compile error, not a blank page. */
export type ServiceIconKey =
  | "moon-star"
  | "sun"
  | "route"
  | "droplets"
  | "heart-handshake"
  | "waves"
  | "cake-slice";

export type ServiceKind = "stay" | "extra";

/**
 * How a price is multiplied against the requested date range. Purely a data
 * concern so the quote helper never re-parses display strings.
 */
export type BillingUnit = "per-night" | "per-day" | "per-visit";

/** A formula or à la carte extra shown in the « Formules & prestations » grid. */
export interface ServiceItem {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Price in euros. Mock value until a real pricing API exists. */
  readonly price: number;
  /** Unit shown next to the price, e.g. « / nuit », « / jour », « / séance ». */
  readonly priceUnit: string;
  /** Billing rule used by the live price estimator in the booking form. */
  readonly billingUnit: BillingUnit;
  readonly kind: ServiceKind;
  /** Key mapped to a Lucide icon inside the Services presentation component. */
  readonly icon: ServiceIconKey;
}

/** Step 1 of the funnel: everything Joséphine needs to know about the dog. */
export type DogSizeClass = "small" | "medium" | "large";

/** Raw step-1 profile values (kept as form strings until validated). */
export interface DogProfileForm {
  readonly dogName: string;
  readonly breed: string;
  /** Empty string until the owner picks a size class. */
  readonly sizeClass: DogSizeClass | "";
  readonly weightKg: string;
  readonly ageYears: string;
}

/** Binary answer to an admission question. */
export type YesNo = "yes" | "no";

/** Stable ids so answers map to questions without positional coupling. */
export type EligibilityQuestionId =
  | "sociable-congenères"
  | "calme-petits-chiens"
  | "vaccinations-a-jour"
  | "anti-parasitaires-a-jour";

/** A single admission question; any « non » answer disqualifies. */
export interface EligibilityQuestion {
  readonly id: EligibilityQuestionId;
  readonly label: string;
  readonly help?: string;
}

export type EligibilityAnswers = Partial<Record<EligibilityQuestionId, YesNo>>;

/** A quoted review shown in the « Avis des familles » section. */
export interface Testimonial {
  readonly id: string;
  readonly author: string;
  /** Locality near Lachy; kept vague on purpose for the mock. */
  readonly location: string;
  readonly dogName: string;
  readonly quote: string;
}

/** Literal union so a missing icon mapping is a compile error, not a blank line. */
export type GalleryIconKey = "house" | "waves" | "armchair" | "mountain";

/** A place of the daily life at Lachy, shown in the « Vie à Lachy » gallery. */
export interface GalleryItem {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Key mapped to a Lucide icon inside the Gallery presentation component. */
  readonly icon: GalleryIconKey;
}

/* -------------------------------------------------------------------------
   Phase 5 — live data. Shapes mirror the Prisma rows (see prisma/schema.prisma)
   and are the ONLY booking/dog/owner types used by /admin and the public form.
--------------------------------------------------------------------------- */

/** Statut d'une réservation, miroir de l'enum Prisma `BookingStatus`. */
export type BookingStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";

/** Plage de dates inclusives (« yyyy-mm-dd »), base des helpers de capacité. */
export interface StayRange {
  readonly startIso: string;
  readonly endIso: string;
}

/** Vue « pensionnaire » sérialisable pour la fiche interne. */
export interface LiveDogView {
  readonly id: string;
  readonly name: string;
  readonly breed: string;
  readonly weightKg: number;
  /** Ex. « 3 ans » — null si la date de naissance est inconnue. */
  readonly ageLabel: string | null;
  readonly isNeutered: boolean;
  readonly sociabilityNotes: string;
  readonly medicalNotes: string;
  /** Validité du vaccin toux du chenil (« yyyy-mm-dd », inclusif). */
  readonly kennelCoughIso: string;
  readonly rabiesIso: string | null;
}

/** Vue « famille » sérialisable (coordonnées + contact d'urgence). */
export interface LiveOwnerView {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly emergencyName: string;
  readonly emergencyPhone: string;
}

/** Réservation réelle chargée depuis PostgreSQL pour le composant client. */
export interface LiveBookingView extends StayRange {
  readonly id: string;
  readonly status: BookingStatus;
  readonly stayServiceId: string;
  /** Nom lisible de la formule (résolu côté serveur depuis SERVICES). */
  readonly stayLabel: string;
  readonly extraServiceIds: readonly string[];
  /** Total calculé côté serveur à l'écriture, en centimes. */
  readonly totalPriceCents: number;
  readonly notes: string;
  readonly dog: LiveDogView;
  readonly owner: LiveOwnerView;
}

/** Chiens + séjours confirmés pour un jour donné (panneau « du jour »). */
export interface DayOccupancy {
  readonly iso: string;
  readonly bookings: readonly LiveBookingView[];
  readonly count: number;
  readonly capacity: number;
}

/* -------------------------------------------------------------------------
   Fiches internes (/admin/dogs) : créneaux de formulaires sérialisables et
   éléments de liste. Les dates de naissance/vaccins voyagent toujours en
   « yyyy-mm-dd » et sontreconverties à MIDI UTC côté serveur.
--------------------------------------------------------------------------- */

/** Valeurs (chaînes) du formulaire chien, pré-remplies ou vides. */
export interface DogFormValues {
  readonly dogName: string;
  readonly breed: string;
  /** Poids en kg, champ texte (« 12,5 » accepté). */
  readonly weightKg: string;
  readonly isNeutered: YesNo;
  readonly sociabilityNotes: string;
  readonly medicalNotes: string;
  readonly kennelCoughIso: string;
  readonly rabiesIso: string;
  readonly birthIso: string;
}

/** Valeurs (chaînes) du formulaire propriétaire/famille. */
export interface OwnerFormValues {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly emergencyName: string;
  readonly emergencyPhone: string;
}

/** Élément de la liste /admin/dogs. */
export interface DogListItem {
  readonly id: string;
  readonly name: string;
  readonly breed: string;
  readonly owner: LiveOwnerView;
  readonly bookingCount: number;
  readonly archived: boolean;
}
