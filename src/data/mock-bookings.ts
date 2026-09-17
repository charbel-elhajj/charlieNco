import type { AdminBooking } from "@/types";

/**
 * Seed month for the internal demo. Fixed on purpose so the calendar always
 * shows a meaningful occupation curve; a real backend would return bookings
 * from the database and the dashboard would keep working untouched.
 */
export const DEMO_YEAR = 2025;
/** 1-12. September 2025: overlaps reach the 4-dog cap exactly once. */
export const DEMO_MONTH = 9;
/** Day pre-selected on first render: the full-house day. */
export const DEMO_FOCUS_ISO = "2025-09-11";

/**
 * Mock confirmed stays. Dates are inclusive on both ends; four overlap on
 * 2025-09-11 to demonstrate the hard capacity cap (see BUSINESS.maxDogsPerDay).
 */
export const MOCK_BOOKINGS: readonly AdminBooking[] = [
  {
    id: "reservation-001",
    invoiceNumber: "FA-2025-0001",
    startIso: "2025-09-08",
    endIso: "2025-09-14",
    stayServiceId: "pension-complete",
    extraServiceIds: ["coussinets"],
    dog: {
      name: "Oreo",
      breed: "Croisé border collie",
      sex: "mâle",
      ageLabel: "3 ans",
      weightKg: 15,
      neutered: true,
      vaccinations: [
        { label: "Maladie de carré, hépatite, parvovirose, leptospirose", validUntilIso: "2026-06-30" },
        { label: "Toux du chenil", validUntilIso: "2026-03-31" },
      ],
      parasiteTreatment: "Traité le 15/07/2025 (collier + vermifuge)",
      diet: {
        food: "Croquettes sans céréales, agneau/riz",
        portions: "2 × 120 g (7 h et 19 h)",
        allergies: "Poulet (démangeaisons)",
        notes: "Mange lentement, laisse toujours la dernière croquette.",
      },
      habits:
        "Dort dans le panier du salon, jamais dans le foyer. Très doux avec les petits chiens, adepte de la sieste après l'effort.",
      medications: "Aucun.",
    },
    owner: { name: "Maëline Perez", email: "maeline.perez@exemple.fr", city: "Courtisols" },
  },
  {
    id: "reservation-002",
    invoiceNumber: "FA-2025-0002",
    startIso: "2025-09-10",
    endIso: "2025-09-12",
    stayServiceId: "pension-jour",
    extraServiceIds: ["piscine"],
    dog: {
      name: "Pistache",
      breed: "Bichon Maltais (comme Charlie !)",
      sex: "femelle",
      ageLabel: "2 ans",
      weightKg: 6,
      neutered: false,
      vaccinations: [
        { label: "Typhus, parvovirose, leptospirose", validUntilIso: "2026-01-31" },
        { label: "Toux du chenil", validUntilIso: "2026-01-15" },
      ],
      parasiteTreatment: "Traité le 01/09/2025 (spot-on)",
      diet: {
        food: "Croquettes mini race, dinde",
        portions: "2 × 45 g mélangées à de la pâtée",
        allergies: "Aucune connue",
        notes: "Volontaire : sert de la pâtée seulement si personne ne regarde.",
      },
      habits:
        "Chienne d'intérieur, couche sur le canapé (interdit, mais personne ne le dit). Prudente les deux premiers jours avec les grands chiens.",
      medications: "Aucun.",
    },
    owner: { name: "Yann Delcourt", email: "yann.delcourt@exemple.fr", city: "Loisy-sur-Marne" },
  },
  {
    id: "reservation-003",
    invoiceNumber: "FA-2025-0003",
    startIso: "2025-09-11",
    endIso: "2025-09-13",
    stayServiceId: "pension-complete",
    extraServiceIds: ["bain"],
    dog: {
      name: "Gaspard",
      breed: "Labrador retriever",
      sex: "mâle",
      ageLabel: "7 ans",
      weightKg: 28,
      neutered: true,
      vaccinations: [
        { label: "Typhus, hépatite, parvovirose, leptospirose", validUntilIso: "2026-08-31" },
        { label: "Toux du chenil", validUntilIso: "2025-12-20" },
      ],
      parasiteTreatment: "Traité le 20/08/2025 (comprimé)",
      diet: {
        food: "Croquettes « poids de forme »",
        portions: "2 × 180 g — ne PAS compléter, régime strict",
        allergies: "Blé",
        notes: "Mendie avec un professionnalisme trouble. Ne rien céder.",
      },
      habits:
        "Vieux sage du groupe : se couche au milieu des jeux pour ramener le calme. Craque les ballons, fuit les pétards.",
      medications: "Oméga-3 : une pompe matin et soir (bol du matin).",
    },
    owner: { name: "Sophie Renard", email: "sophie.renard@exemple.fr", city: "Lachy" },
  },
  {
    id: "reservation-004",
    invoiceNumber: "FA-2025-0004",
    startIso: "2025-09-11",
    endIso: "2025-09-12",
    stayServiceId: "promenade",
    extraServiceIds: ["friandises"],
    dog: {
      name: "Perle",
      breed: "Jack Russell terrier",
      sex: "femelle",
      ageLabel: "9 ans",
      weightKg: 7,
      neutered: true,
      vaccinations: [
        { label: "Typhus, parvovirose, leptospirose", validUntilIso: "2026-04-30" },
        { label: "Toux du chenil", validUntilIso: "2025-11-30" },
      ],
      parasiteTreatment: "Traité le 05/09/2025 (spray)",
      diet: {
        food: "Ration ménagère maison (apportée froide en boîte)",
        portions: "2 × 150 g",
        allergies: "Œuf",
        notes: "Négocie pour chaque friandise. Négocie mal.",
      },
      habits:
        "Retraitée du terrier : adore renifler, déteste l'eau. Prefère une balade en tête-à-tête au bruit du groupe.",
      medications: "Anti-inflammatoire le matin (bol du matin) jusqu'au 15/09.",
    },
    owner: { name: "Karim Bensaïd", email: "karim.bensaid@exemple.fr", city: "Prautres" },
  },
] as const;
