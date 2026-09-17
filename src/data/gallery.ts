import type { GalleryItem } from "@/types";

/**
 * Places of the daily routine at Lachy. No real photos exist yet: the Gallery
 * component renders themed SVG scenes for these items until Joséphine's photos
 * are available (image fields can be added to the type later without UI rewrite).
 */
export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: "jardin-clos",
    name: "Le jardin clos",
    description:
      "Un grand terrain bien fermé où chacun joue, se repose ou nous surveille depuis la table du jardin.",
    icon: "house",
  },
  {
    id: "piscines",
    name: "Les piscines pour chiens",
    description:
      "Deux bassins à la belle saison : ceux qui adorent l'eau y trempent les pattes, les autres regardent dignement.",
    icon: "waves",
  },
  {
    id: "coins-calme",
    name: "La maison & les coins calme",
    description:
      "Corbeilles moelleuses, salon interdit (sauf à Charlie) et siestes au calme loin du bruit de la route.",
    icon: "armchair",
  },
  {
    id: "sentiers",
    name: "Les sentiers autour de Lachy",
    description:
      "Balades en petit groupe sur les chemins de terre et les coteaux, à l'ombre des vignes.",
    icon: "mountain",
  },
] as const;
