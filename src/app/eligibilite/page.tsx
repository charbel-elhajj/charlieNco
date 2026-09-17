import type { Metadata } from "next";
import { EligibilityWizard } from "@/components/booking/EligibilityWizard";
import { CharlieAvatar } from "@/components/mascot/CharlieAvatar";
import { BUSINESS, CAPACITY_NOTE, MASCOT_AVATAR_SRC } from "@/data/site";

export const metadata: Metadata = {
  title: `Admission — ${BUSINESS.legalName}`,
  description: `Quatre questions avant la réservation : profil, tempérament, santé. ${CAPACITY_NOTE}`,
};

/** Qualification funnel page: quiz + (if eligible) the mocked booking form. */
export default function EligibilitePage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6" aria-labelledby="admission-titre">
      <div className="flex items-center gap-4">
        <CharlieAvatar src={MASCOT_AVATAR_SRC} size="md" animation="hover" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
            Admission — {CAPACITY_NOTE}
          </p>
          <h1
            id="admission-titre"
            className="mt-1 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
          >
            Votre loulou est-il un bon candidat&nbsp;?
          </h1>
        </div>
      </div>

      <p className="mt-4 text-sm leading-7 text-muted">
        Quatre étapes, deux minutes, et surtout beaucoup de flair : ce quiz remplace le test
        d&apos;admission en personne. Répondez honnêtement — ici, pas de cage ni de compromis sur la
        sociabilité et les vaccins.
      </p>

      <div className="mt-8">
        <EligibilityWizard />
      </div>
    </section>
  );
}
