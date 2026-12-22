"use client";

import { useState } from "react";
import Image from "next/image";

export type CharlieAvatarAnimation = "still" | "hover" | "always" | "loading";
export type CharlieAvatarSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface CharlieAvatarProps {
  /** Hand-drawn Charlie emblem (local /mascot asset). */
  readonly src: string;
  readonly alt?: string;
  readonly size?: CharlieAvatarSize;
  readonly animation?: CharlieAvatarAnimation;
  readonly className?: string;
}

export const CHARLIE_AVATAR_ALT =
  "Charlie, le bichon maltais blanc, mascotte de la pension";

/** Organic, asymmetrical amber backdrop shared by the hero stage and every avatar. */
export const MASCOT_BLOB_CLASS =
  "bg-amber-100/70 rounded-[45%_55%_63%_37%_/_41%_44%_56%_59%]";

/** Rendered box per size token (px), kept in sync with the srcset hints below. */
const SIZE_CLASS: Record<CharlieAvatarSize, string> = {
  sm: "size-12",
  md: "size-20",
  lg: "size-32",
  xl: "size-44",
  "2xl": "size-56 lg:size-64",
};

/** srcset hint matching each token so the browser never over/under-fetches. */
const SIZE_SOURCE: Record<CharlieAvatarSize, string> = {
  sm: "48px",
  md: "80px",
  lg: "128px",
  xl: "176px",
  "2xl": "256px",
};

/** Mascot motion: static emblem, wiggle on hover, wiggle always, or bobbing skeleton. */
const FACE_CLASS: Record<CharlieAvatarAnimation, string> = {
  still: "",
  hover: "group-hover/charlie:animate-wiggle motion-safe:transition-transform",
  always: "animate-wiggle",
  loading: "animate-bob opacity-60 grayscale",
};

/**
 * Mascot avatar: the hand-drawn Charlie emblem on the shared amber blob,
 * covering the states used across the site (CSS wiggle, animated loading
 * state). The old inline SVG cartoon was retired: the regenerated hand-drawn
 * emblem (Flux 3, same linework as the official logo) renders crisper at
 * every size via next/image. Presentation only, zero business logic.
 */
export function CharlieAvatar({
  src,
  alt = CHARLIE_AVATAR_ALT,
  size = "md",
  animation = "still",
  className = "",
}: CharlieAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const isLoading = animation === "loading";
  const showStaticImage = !imageFailed;

  return (
    <div
      className={`group/charlie relative flex shrink-0 items-center justify-center ${SIZE_CLASS[size]} ${className}`}
      role={isLoading ? "status" : "img"}
      aria-busy={isLoading || undefined}
    >
      <span aria-hidden="true" className={`absolute inset-0 ${MASCOT_BLOB_CLASS}`} />
      {showStaticImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={SIZE_SOURCE[size]}
          className={`relative z-10 object-contain drop-shadow-sm select-none ${FACE_CLASS[animation]}`}
          onError={() => setImageFailed(true)}
          unoptimized={src.startsWith("/mascot/")}
        />
      ) : null}
      {isLoading ? (
        <span className="sr-only">Chargement de la mascotte…</span>
      ) : null}
      {!isLoading && !showStaticImage ? (
        <span className="sr-only">{alt}</span>
      ) : null}
    </div>
  );
}
