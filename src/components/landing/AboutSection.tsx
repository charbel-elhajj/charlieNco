import Image from "next/image";
import { LandingSection } from "@/components/landing/LandingSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BUSINESS } from "@/data/site";

/**
 * Real family photos pinned to the collage (square crops), each tilted for a
 * scrapbook feel.
 */
const COLLAGE_PHOTOS = [
  {
    src: "/scrap-book/gros-toutou-dans-leau.png",
    name: "gros toutou dans l'eau",
    tilt: "rotate-[-5deg]",
    position: "left-0 top-[2%] w-[52%]",
  },
  {
    src: "/scrap-book/bibi-infatigable.png",
    name: "bibi infatigable",
    tilt: "rotate-[4deg]",
    position: "right-0 top-[10%] w-[46%]",
  },
  {
    src: "/scrap-book/Jo-charlie.png",
    name: "Joséphine et Charlie",
    tilt: "rotate-[2deg]",
    position: "bottom-0 left-[24%] w-[50%]",
  },
] as const;

/**
 * « L'esprit de famille »: Joséphine's philosophy on the left, a messy photo
 * collage of Joséphine and Charlie's real photos on the right.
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
          aria-label="Photos souvenirs de la maison"
        >
          {COLLAGE_PHOTOS.map(({ src, name, tilt, position }, index) => (
            <figure
              key={src}
              className={`absolute ${position} ${tilt} border-8 border-white shadow-xl transition-transform duration-300 hover:rotate-0`}
              style={{ zIndex: index + 1 }}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-cream">
                <Image
                  src={src}
                  alt={`Photo : ${name}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, 90vw"
                  className="object-cover"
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
