import { BadgeCheck } from "lucide-react";
import { CharlieMascotStage } from "@/components/mascot/CharlieMascotStage";
import { Button } from "@/components/ui/Button";
import { BUSINESS, CAPACITY_NOTE, HEADER_CTA } from "@/data/site";

/**
 * First screen: pun headline and the two primary CTAs on the left, the full
 * official logo badge floating on an organic blob on the right, bone / paw /
 * sparkle chips bobbing around it.
 */
export function HeroSection() {
  return (
    <section aria-labelledby="accueil-titre" className="border-b border-solid border-fur-shade">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-biscuit-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-terracotta">
            <BadgeCheck className="size-4" aria-hidden focusable="false" />
            {CAPACITY_NOTE}
          </p>

          <h1
            id="accueil-titre"
            className="text-4xl font-bold leading-tight tracking-tight text-brand sm:text-5xl"
          >
            Des vacances qui ont du chien, à la campagne
          </h1>

          <p className="text-lg leading-8 text-muted">
            {BUSINESS.founder} ouvre sa maison à {BUSINESS.city} : {BUSINESS.tagline.toLowerCase()}{' '}
            Le jardin clos, des piscines pour chiens, des siestes au calme et des balades sur les
            sentiers de la {BUSINESS.department}.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button href={HEADER_CTA.href} size="lg">
              {HEADER_CTA.label}
            </Button>
            <Button href="#formules" variant="secondary" size="lg">
              Découvrir la pension
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 justify-self-center">
          <p className="text-sm font-medium text-muted">
            {BUSINESS.mascot}, {BUSINESS.breed} et hôte honoraire de la maison
          </p>
          <CharlieMascotStage />
        </div>
      </div>
    </section>
  );
}
