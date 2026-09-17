import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Armchair, House, Mountain, Waves } from "lucide-react";
import { LandingSection } from "@/components/landing/LandingSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { GALLERY_ITEMS } from "@/data/gallery";
import type { GalleryIconKey } from "@/types";
import type { GalleryItem } from "@/types";

/** Data `icon` keys -> Lucide components. */
const GALLERY_ICONS: Record<GalleryIconKey, LucideIcon> = {
  house: House,
  waves: Waves,
  armchair: Armchair,
  mountain: Mountain,
};

/**
 * Data `icon` keys -> mismatched corner radii. Each scene is deliberately
 * asymmetrical (one soft pebble, one pointed corner) so the aligned 2x2 grid
 * still reads as a hand-sorted photo wall.
 */
const GALLERY_SCENE_RADIUS: Record<GalleryIconKey, string> = {
  house: "rounded-tl-3xl rounded-br-3xl rounded-tr-md rounded-bl-md",
  waves: "rounded-tr-3xl rounded-bl-3xl rounded-tl-md rounded-br-md",
  armchair: "rounded-tl-3xl rounded-tr-md rounded-br-md rounded-bl-3xl",
  mountain: "rounded-tr-3xl rounded-tl-md rounded-bl-md rounded-br-3xl",
};

/** Intrinsic ratio of the placeholder SVG scenes (viewBox 400x300). */
const SCENE_ASPECT = "aspect-[4/3]";

/**
 * Placeholder illustrated scene until Joséphine's real photos land.
 * Uses unoptimized local SVGs, like the mascot avatar.
 */
function GalleryScene({ item }: { readonly item: GalleryItem }) {
  return (
    <div
      className={`relative ${SCENE_ASPECT} w-full overflow-hidden bg-brand-soft ${GALLERY_SCENE_RADIUS[item.icon]}`}
    >
      <Image
        src={`/scenes/${item.id}.svg`}
        alt={`Illustration : ${item.name}`}
        fill
        sizes="(min-width: 640px) 50vw, 100vw"
        className="object-cover"
        unoptimized
      />
    </div>
  );
}

export function GallerySection() {
  return (
    <LandingSection id="galerie">
      <SectionHeading
        eyebrow="Vie à Lachy"
        title="Ce que vivent les pensionnaires entre deux balades"
        titleId="galerie-titre"
        description="Illustrations provisoires : les vraies photos du jardin, des piscines, des coins calme et des sentiers les remplaceront sans changer la page."
      />

      <ul className="mt-10 grid gap-6 sm:grid-cols-2">
        {GALLERY_ITEMS.map((item) => {
          const Icon = GALLERY_ICONS[item.icon];
          return (
            <li key={item.id}>
              <Card className="h-full w-full overflow-hidden !p-0">
                <GalleryScene item={item} />
                <div className="flex items-start gap-3 p-6">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Icon className="size-5" aria-hidden focusable="false" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-brand">{item.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{item.description}</p>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </LandingSection>
  );
}
