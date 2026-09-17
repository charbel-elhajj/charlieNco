import Image from "next/image";
import { LandingSection } from "@/components/landing/LandingSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BUSINESS } from "@/data/site";

/** Placeholder scenes pinned to the collage, each tilted for a scrapbook feel. */
const COLLAGE_PHOTOS = [
  { id: "jardin-clos", name: "Le jardin clos", tilt: "rotate-[-6deg]", position: "left-0 top-4 w-[58%]" },
  { id: "piscines", name: "Les piscines", tilt: "rotate-[4deg]", position: "right-0 top-10 w-[52%]" },
  { id: "sentiers", name: "Les sentiers", tilt: "rotate-[-2deg]", position: "bottom-0 left-[18%] w-[56%]" },
] as const;

/**
 * « L'esprit de famille »: Joséphine's philosophy on the left, a messy photo
 * collage of placeholder scenes on the right until real photos land.
 */
export function AboutSection() {
  return (
    <LandingSection id="esprit-de-famille" variant="soft">
      <SectionHeading
        eyebrow="L'esprit de famille"
        title="Une maison, pas un chenil"
        titleId="esprit-de-famille-titre"
        description="Ici, pas de rangée de boxes en inox ni de rotation industrielle. On cuisine pour quatre, on dort à côté, on connaît chaque loulou par son prénom."
      />

      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
        <div className="space-y-6 text-base leading-7 text-bark">
          <p>
            {BUSINESS.founder} est une amoureuse des chiens et a passé des années à mener des petites
            meutes sur les chemins de la {BUSINESS.department}. L&apos;idée de {BUSINESS.legalName}{" "}
            est née de ce constat : les chiens ne sont pas des colis à stocker pendant les vacances,
            mais des membres de la famille qui ont besoin d&apos;un rythme, des repères et de copains
            triés sur le volet.
          </p>
          <p>
            Chaque accueil commence par une rencontre à la maison, à {BUSINESS.city}. Si le courant
            ne passe pas avec le groupe ou avec {BUSINESS.mascot}, on vous le dit honnêtement et on
            refuse la place : mieux vaut un non franc qu&apos;un séjour forcé. Les admis, eux,
            partent en vacances l&apos;esprit tranquille — et repartent avec des photos du jour.
          </p>
        </div>

        {/* Collage de photos « imprimées », empilées et légèrement de travers. */}
        <div
          className="relative mx-auto aspect-square w-full max-w-md"
          role="group"
          aria-label="Photos de la maison et des activités"
        >
          {COLLAGE_PHOTOS.map(({ id, name, tilt, position }, index) => (
            <figure
              key={id}
              className={`absolute ${position} ${tilt} border-8 border-white shadow-xl transition-transform duration-300 hover:rotate-0`}
              style={{ zIndex: index + 1 }}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                <Image
                  src={`/scenes/${id}.svg`}
                  alt={`Illustration : ${name}`}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  unoptimized
                />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </LandingSection>
  );
}
