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

/** Literal union so a missing icon mapping is a compile error, not a blank page. */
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
   Phase 4 — internal admin dashboard (mock). Shapes mirror a future Prisma
   schema / API payload so the UI never needs a rewrite when wired up.
--------------------------------------------------------------------------- */

export type DogSex = "mâle" | "femelle";

/** One up-to-date vaccination shown on the « fiche pensionnaire ». */
export interface VaccinationRecord {
  readonly label: string;
  /** Validity limit shown to Joséphine; admission requires all current. */
  readonly validUntilIso: string;
}

/** Feeding habits and dietary restrictions of one boarder. */
export interface DogDiet {
  readonly food: string;
  readonly portions: string;
  readonly allergies: string;
  readonly notes: string;
}

/** Everything the household needs to know about one dog in care. */
export interface DogRecord {
  readonly name: string;
  readonly breed: string;
  readonly sex: DogSex;
  readonly ageLabel: string;
  readonly weightKg: number;
  readonly neutered: boolean;
  readonly vaccinations: readonly VaccinationRecord[];
  /** Human-readable last treatment summary (puces, tiques, vers). */
  readonly parasiteTreatment: string;
  readonly diet: DogDiet;
  /** Habits at home: sleep, loneliness, group life… */
  readonly habits: string;
  readonly medications: string;
}

/** The paying owner, mocked. */
export interface OwnerRecord {
  readonly name: string;
  readonly email: string;
  readonly city: string;
}

/** A confirmed stay on the admin calendar; also the invoice source. */
export interface AdminBooking {
  readonly id: string;
  readonly invoiceNumber: string;
  /** Inclusive stay dates, ISO « yyyy-mm-dd » (lexicographic compare is safe). */
  readonly startIso: string;
  readonly endIso: string;
  /** Formula rented for the whole stay (exclusive, like the booking form). */
  readonly stayServiceId: string;
  readonly extraServiceIds: readonly string[];
  readonly dog: DogRecord;
  readonly owner: OwnerRecord;
}

/** Which internal preview modal is open above the dashboard. */
export type AdminModalView = "fiche" | "facture";
