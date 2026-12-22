"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Bone, PawPrint, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { MASCOT_BLOB_CLASS } from "@/components/mascot/CharlieAvatar";
import { BRAND_LOGO_ALT, BRAND_LOGO_SRC } from "@/data/site";

/** Full official logo badge: square intrinsic box, fluid sizing handled by IMAGE_CLASS. */
const MASCOT_WIDTH_PX = 360;
const MASCOT_HEIGHT_PX = 360;

/** Exact utility list for the mascot image: fluid, centered, above the blob.
 Sized at 72% of the stage box so the circular wreath border never touches the floating chips. */
const IMAGE_CLASS =
  "relative z-10 w-[72%] mx-auto h-auto object-contain select-none drop-shadow-2xl";

/** Positioned variant used behind the mascot inside the hero stage. */
const BLOB_CLASS = `absolute inset-0 ${MASCOT_BLOB_CLASS}`;

/** One full "breath" of the backdrop blob (seconds). */
const BLOB_BREATH_SECONDS = 6;
/** One full happy head-rock cycle (seconds) and its amplitude (degrees). */
const HEAD_ROCK_SECONDS = 4;
const HEAD_ROCK_DEGREES = 3;
/** Bob amplitude for the floating chips (pixels). */
const BOB_AMPLITUDE_PX = 10;

/** Shared chip look for the three floating decorations. */
const CHIP_CLASS =
  "absolute z-20 flex items-center justify-center p-2.5 rounded-full bg-white shadow-md text-brand";

/** Floating decoration keys. Literal union so a missing icon mapping stays a compile error. */
type FloatingIconKey = "os" | "patte" | "etoile";

interface FloatingIcon {
  readonly key: FloatingIconKey;
  readonly icon: LucideIcon;
  /** Anchor of the chip, relative to the mascot box. */
  readonly positionClass: string;
  /** Seconds for one full up/down cycle — deliberately desynchronised. */
  readonly duration: number;
}

const FLOATING_ICONS: readonly FloatingIcon[] = [
  { key: "os", icon: Bone, positionClass: "-left-2 top-12", duration: 3 },
  { key: "patte", icon: PawPrint, positionClass: "-right-2 top-10", duration: 3.8 },
  { key: "etoile", icon: Sparkles, positionClass: "bottom-12 right-0", duration: 4.5 },
];

/**
 * Hero stage: the full official logo badge floating on an organic breathing
 * blob, rocking gently on its own, with three icon chips bobbing on
 * independent yoyo loops. The curved lettering stays legible at this size,
 * so we show the real logo instead of the compact emblem. Purely
 * presentational.
 */
export function CharlieMascotStage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[300px] items-center justify-center md:max-w-[350px]">
      <motion.div
        aria-hidden="true"
        className={BLOB_CLASS}
        animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
        transition={{
          duration: BLOB_BREATH_SECONDS,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
        }}
      />

      {/* Head rocking is animated on a wrapper so the static Image stays plain. */}
      <motion.div
        className="relative z-10 flex w-full justify-center"
        animate={
          reduceMotion ? undefined : { rotate: [-HEAD_ROCK_DEGREES, HEAD_ROCK_DEGREES, -HEAD_ROCK_DEGREES] }
        }
        transition={{
          duration: HEAD_ROCK_SECONDS,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
        }}
      >
        <Image
          src={BRAND_LOGO_SRC}
          alt={BRAND_LOGO_ALT}
          width={MASCOT_WIDTH_PX}
          height={MASCOT_HEIGHT_PX}
          priority
          className={IMAGE_CLASS}
        />
      </motion.div>

      {FLOATING_ICONS.map(({ key, icon: Icon, positionClass, duration }) => (
        <motion.div
          key={key}
          aria-hidden="true"
          className={`${positionClass} ${CHIP_CLASS}`}
          animate={reduceMotion ? undefined : { y: [0, -BOB_AMPLITUDE_PX, 0] }}
          transition={{
            duration,
            ease: "easeInOut",
            repeat: Number.POSITIVE_INFINITY,
          }}
        >
          <Icon className="size-5" aria-hidden focusable="false" />
        </motion.div>
      ))}
    </div>
  );
}
