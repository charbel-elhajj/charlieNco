import type { Testimonial } from "@/types";

/** Fictitious demo reviews, shaped for a future real-review API. */
export const TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "avis-camille",
    author: "Camille D.",
    location: "Sézanne",
    dogName: "Lupa (berger australien)",
    quote:
      "Trois nuits, des nouvelles photos chaque soir, et Lupa revenue détendue et propre. On a rarement eu un tel suivi — ça change des chenils anonymes.",
  },
  {
    id: "avis-hugo",
    author: "Hugo M.",
    location: "Avenay-Val-d'Or",
    dogName: "Frometon (bouledogue français)",
    quote:
      "Frometon n'est pas facile avec les grands chiens. Joséphine a pris le temps du test d'admission et l'a présenté en douceur : aujourd'hui, il attend ses « vacances » avec impatience.",
  },
  {
    id: "avis-sylvie",
    author: "Sylvie R.",
    location: "Luchey (Aube)",
    dogName: "Java (croisée labrador)",
    quote:
      "Des vraies vacances qui ont du chien : balades, bain, et un bilan santé au retour. Le groupe de quatre maximum n'est pas une promesse de façade, ça se voit tout de suite.",
  },
] as const;
