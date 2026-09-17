import type { ServiceItem } from "@/types";

/**
 * Mock catalog: core formulas first, then à la carte extras.
 * Prices are fictional demo values; swapping this file for an API call
 * requires zero UI rewrite (see TECH_STACK_AND_CODE_GUIDELINES.md).
 */
export const SERVICES: readonly ServiceItem[] = [
  {
    id: "pension-complete",
    name: "Pension complète (nuitée)",
    description:
      "Jour et nuit à la maison, avec les copains du groupe, les dodos au chaud et les balades sur les sentiers autour de Lachy.",
    price: 25,
    priceUnit: "/ nuit",
    billingUnit: "per-night",
    kind: "stay",
    icon: "moon-star",
  },
  {
    id: "pension-jour",
    name: "Pension de jour",
    description:
      "Debout le matin, retrouvé le soir : jardin clos, siestes à l'ombre et jeux collectifs toute la journée.",
    price: 15,
    priceUnit: "/ jour",
    billingUnit: "per-day",
    kind: "stay",
    icon: "sun",
  },
  {
    id: "promenade",
    name: "Promenade en meute ou individuelle",
    description:
      "Une sortie sur les sentiers alentour, en petit groupe équilibré ou en tête-à-tête si votre loulou préfère le calme.",
    price: 10,
    priceUnit: "/ sortie",
    billingUnit: "per-visit",
    kind: "stay",
    icon: "route",
  },
  {
    id: "bain",
    name: "Shampoing & bain doux",
    description:
      "Un shampoing doux, rincé sans drame, pour un départ à la maison tout doux et tout propre.",
    price: 12,
    priceUnit: "/ séance",
    billingUnit: "per-visit",
    kind: "extra",
    icon: "droplets",
  },
  {
    id: "coussinets",
    name: "Soin coussinets & truffe",
    description:
      "Baume hydratant sur les coussinets et la truffe, parce que le sel de l'hiver et les sentiers d'été maltraitent les pattes.",
    price: 8,
    priceUnit: "/ séance",
    billingUnit: "per-visit",
    kind: "extra",
    icon: "heart-handshake",
  },
  {
    id: "piscine",
    name: "Session dans les piscines",
    description:
      "Trempette surveillée dans les bassins chauffés à la belle saison — Charlie y trempe poliment une patte.",
    price: 6,
    priceUnit: "/ séance",
    billingUnit: "per-visit",
    kind: "extra",
    icon: "waves",
  },
  {
    id: "friandises",
    name: "Friandises gourmandes personnalisées",
    description:
      "Des douceurs adaptées aux goûts et aux habitudes de votre chien, préparées à la maison.",
    price: 4,
    priceUnit: "/ lot",
    billingUnit: "per-visit",
    kind: "extra",
    icon: "cake-slice",
  },
] as const;
