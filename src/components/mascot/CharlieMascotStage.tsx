"use client";

import type { LucideIcon } from "lucide-react";
import { Bone, PawPrint, Volleyball } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { CharlieAvatar } from "@/components/mascot/CharlieAvatar";

/**
 * Decorative toys floating around Charlie. Literal union keys so a missing
 * icon mapping stays a compile error (same pattern as `ServiceIconKey`).
 * `Volleyball` stands in for a tennis ball: this Lucide build has no tennis icon.
 */
type MascotPropKey = "os" | "balle" | "patte";

interface FloatingProp {
  readonly key: MascotPropKey;
  readonly icon: LucideIcon;
  /** Anchor of the toy chip, relative to the mascot box. */
  readonly positionClass: string;
  /** Seconds for one full up/down cycle — deliberately desynchronised. */
  readonly duration: number;
  readonly delay: number;
  /** Float amplitude in pixels on the Y axis. */
  readonly amplitude: number;
}

const FLOATING_PROPS: readonly FloatingProp[] = [
  { key: "os", icon: Bone, positionClass: "-left-5 top-6", duration: 5.5, delay: 0, amplitude: 12 },
  { key: "balle", icon: Volleyball, positionClass: "-right-4 top-1/3", duration: 6.8, delay: 0.8, amplitude: 16 },
  { key: "patte", icon: PawPrint, positionClass: "-bottom-5 left-8", duration: 4.6, delay: 1.6, amplitude: 9 },
];

/** Organic, asymmetrical backdrop: no clipped corners, no boxy halo. */
const BLOB_CLASS =
  "absolute -inset-4 -z-10 rounded-[40%_60%_70%_30%_/_40%_50%_60%_50%] bg-orange-200/50";

const TOY_CLASS =
  "absolute flex size-10 items-center justify-center rounded-full bg-card text-terracotta shadow-sm ring-1 ring-fur-shade";

/**
 * Hero mascot stage: oversized avatar, organic backdrop blob and three toys
 * floating on independent yoyo loops. Purely presentational, no business logic.
 */
export function CharlieMascotStage({ src }: { readonly src?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative">
      <div aria-hidden="true" className={BLOB_CLASS} />

      <CharlieAvatar src={src} size="2xl" animation="hover" />

      {FLOATING_PROPS.map(({ key, icon: Icon, positionClass, duration, delay, amplitude }) => (
        <motion.div
          key={key}
          aria-hidden="true"
          className={`${positionClass} ${TOY_CLASS}`}
          initial={false}
          animate={reduceMotion ? undefined : { y: [0, -amplitude, 0] }}
          transition={
            reduceMotion
              ? undefined
              : { duration, delay, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY }
          }
        >
          <Icon className="size-5" aria-hidden focusable="false" />
        </motion.div>
      ))}
    </div>
  );
}
