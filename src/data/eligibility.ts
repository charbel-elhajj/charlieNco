import type { EligibilityQuestion, YesNo } from "@/types";

/**
 * Admission questionnaire. Every question is mandatory and every « non » is
 * disqualifying: Joséphine only takes dogs that fit family life at Lachy.
 * Shapes mirror a future dynamic form / API payload.
 */
export const TEMPERAMENT_QUESTIONS: readonly EligibilityQuestion[] = [
  {
    id: "sociable-congenères",
    label: "Votre chien est-il sociable avec ses congénères ?",
    help: "À la maison, il partagera le jardin et les siestes avec trois autres chiens maximum.",
  },
  {
    id: "calme-petits-chiens",
    label: "Reste-t-il calme et doux en présence d'un petit chien comme Charlie ?",
    help: "Charlie, 5 kg de bichon maltais, vit à la maison : la cohabitation se teste avant tout.",
  },
] as const;

export const HEALTH_QUESTIONS: readonly EligibilityQuestion[] = [
  {
    id: "vaccinations-a-jour",
    label: "Ses vaccinations sont-elles à jour, y compris la toux du chenil ?",
    help: "Le certificat vétérinaire sera demandé à l'arrivée.",
  },
  {
    id: "anti-parasitaires-a-jour",
    label: "Traitements anti-parasitaires (puces, tiques, vers) à jour ?",
    help: "Obligatoire pour protéger tout le groupe.",
  },
] as const;

/** Display labels for yes/no answers (UI stays 100 % French). */
export const YES_NO_LABELS: Record<YesNo, string> = {
  yes: "Oui",
  no: "Non",
};
