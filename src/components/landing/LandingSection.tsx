import type { ReactNode } from "react";

export type LandingSectionVariant = "cream" | "soft";

const VARIANT_CLASS: Record<LandingSectionVariant, string> = {
  cream: "",
  soft: "bg-brand-soft",
};

/**
 * Anchor-friendly page section: owns the id used by header navigation
 * (`#esprit-de-famille`, `#formules`, `#galerie`, `#avis`) and exposes the
 * heading to assistive tech via aria-labelledby.
 */
export function LandingSection({
  id,
  variant = "cream",
  children,
}: {
  readonly id: string;
  readonly variant?: LandingSectionVariant;
  readonly children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className={`scroll-mt-20 ${VARIANT_CLASS[variant]}`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">{children}</div>
    </section>
  );
}
