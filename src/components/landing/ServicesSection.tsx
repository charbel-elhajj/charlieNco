import type { LucideIcon } from "lucide-react";
import { CakeSlice, Droplets, HeartHandshake, MoonStar, Route, Sun, Waves } from "lucide-react";
import { LandingSection } from "@/components/landing/LandingSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { SERVICES } from "@/data/services";
import type { ServiceIconKey } from "@/types";
import type { ServiceItem } from "@/types";

/** Id of the formula highlighted with the « Recommandé » badge. */
const FEATURED_SERVICE_ID = "pension-complete";

/** Data `icon` keys -> Lucide components (presentation stays in the component). */
const SERVICE_ICONS: Record<ServiceIconKey, LucideIcon> = {
  "moon-star": MoonStar,
  sun: Sun,
  route: Route,
  droplets: Droplets,
  "heart-handshake": HeartHandshake,
  waves: Waves,
  "cake-slice": CakeSlice,
};

/** Service card: lifts on hover and its Lucide icon wags (`animate-wiggle`). */
function ServiceCard({ item }: { readonly item: ServiceItem }) {
  const Icon = SERVICE_ICONS[item.icon];
  const featured = item.id === FEATURED_SERVICE_ID;
  const hoverRing =
    item.kind === "stay" ? "hover:ring-brand/60" : "hover:ring-biscuit/70";

  return (
    <Card
      className={`group relative flex h-full w-full flex-col gap-3 transition-all duration-300 hover:-translate-y-2 ${hoverRing} ${
        featured
          ? "bg-brand-tint/50! ring-2 ring-brand hover:ring-brand"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-biscuit-soft text-terracotta">
          <Icon
            className="size-6 group-hover:animate-wiggle"
            aria-hidden
            focusable="false"
          />
        </span>
        {item.kind === "extra" ? (
          <span className="rounded-full bg-biscuit-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-terracotta">
            À la carte
          </span>
        ) : null}
      </div>
      <h3 className="text-base font-semibold text-brand">{item.name}</h3>
      <p className="flex-1 text-sm leading-6 text-muted">{item.description}</p>
      <p className="text-sm font-semibold text-bark">
        {item.price} €{" "}
        <span className="font-normal text-muted">{item.priceUnit}</span>
      </p>
      {featured ? (
        <span className="absolute -right-3 -top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-fur shadow-sm">
          Recommandé
        </span>
      ) : null}
    </Card>
  );
}

/** « Formules & prestations »: core stays + à la carte extras grid. */
export function ServicesSection() {
  const stays = SERVICES.filter((item) => item.kind === "stay");
  const extras = SERVICES.filter((item) => item.kind === "extra");

  return (
    <LandingSection id="formules">
      <SectionHeading
        eyebrow="Formules & prestations"
        title="Le séjour de votre loulou, sur mesure"
        titleId="formules-titre"
        description="Tarifs de démonstration, à confirmer avec Joséphine. Les options à la carte s&apos;ajoutent au séjour lors de la demande de réservation."
      />

      <h3 className="mt-10 text-sm font-semibold uppercase tracking-wide text-muted">Le séjour</h3>
      <ul className="mt-4 grid gap-6 md:grid-cols-3">
        {stays.map((item) => (
          <li key={item.id}>
            <ServiceCard item={item} />
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-sm font-semibold uppercase tracking-wide text-muted">
        Les options à la carte
      </h3>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {extras.map((item) => (
          <li key={item.id}>
            <ServiceCard item={item} />
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
