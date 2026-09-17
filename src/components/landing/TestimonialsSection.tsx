"use client";

import { Quote } from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { LandingSection } from "@/components/landing/LandingSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { TESTIMONIALS } from "@/data/testimonials";

/** Seconds each review card waits before sliding up after the previous one. */
const REVIEW_STAGGER_SECONDS = 0.2;

/** Duration of a single card's slide-up + fade-in, in seconds. */
const REVIEW_REVEAL_SECONDS = 0.5;

/** Parent list: broadcasts the reveal state, staggering its children. */
const LIST_VARIANTS: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: REVIEW_STAGGER_SECONDS } },
};

/** One review card: slide up + fade in when the list enters the viewport. */
const CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: REVIEW_REVEAL_SECONDS, ease: "easeOut" },
  },
};

/**
 * « Avis des familles »: community reviews (fictitious demo content),
 * revealed one by one on scroll via Framer Motion staggered variants.
 */
export function TestimonialsSection() {
  return (
    <LandingSection id="avis" variant="soft">
      <SectionHeading
        eyebrow="Avis des familles"
        title="Une équipe qui a du flair, des familles qui le disent"
        titleId="avis-titre"
        description="Avis de démonstration, au format des futurs retours des propriétaires de la commune et des alentours."
      />

      <motion.ul
        className="mt-10 grid gap-6 md:grid-cols-3"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={LIST_VARIANTS}
      >
        {TESTIMONIALS.map((testimonial) => (
          <motion.li key={testimonial.id} variants={CARD_VARIANTS} className="flex h-full">
            <Card className="flex w-full flex-col gap-4">
              <Quote className="size-6 text-biscuit" aria-hidden focusable="false" />
              <blockquote className="flex-1 text-sm leading-6 text-bark">
                « {testimonial.quote} »
              </blockquote>
              <footer className="flex items-center gap-3 border-t border-solid border-fur-shade pt-4">
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand"
                >
                  {testimonial.author.charAt(0)}
                </span>
                <div className="text-sm leading-5">
                  <p className="font-semibold text-bark">
                    {testimonial.author} — {testimonial.dogName}
                  </p>
                  <p className="text-muted">{testimonial.location}</p>
                </div>
              </footer>
            </Card>
          </motion.li>
        ))}
      </motion.ul>
    </LandingSection>
  );
}
