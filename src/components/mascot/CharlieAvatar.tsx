"use client";

import { useState } from "react";
import Image from "next/image";
import { CharlieMascotFace } from "@/components/mascot/CharlieMascotFace";

export type CharlieAvatarAnimation = "still" | "hover" | "always" | "loading";

export type CharlieAvatarSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface CharlieAvatarProps {
  /** Static image (local asset or remote URL). Falls back to the inline cartoon. */
  readonly src?: string;
  readonly alt?: string;
  readonly size?: CharlieAvatarSize;
  readonly animation?: CharlieAvatarAnimation;
  readonly className?: string;
}

export const CHARLIE_AVATAR_ALT = "Charlie, le bichon maltais blanc, mascotte de la pension";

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

/** Mascot motion: static cartoon, wiggle on hover, wiggle always, or bobbing skeleton. */
const FACE_CLASS: Record<CharlieAvatarAnimation, string> = {
  still: "",
  hover: "group-hover/charlie:animate-wiggle motion-safe:transition-transform",
  always: "animate-wiggle",
  loading: "animate-bob opacity-60 grayscale",
};

const FRAME_CLASS: Record<CharlieAvatarAnimation, string> = {
  still: "ring-1 ring-fur-shade",
  hover: "ring-1 ring-fur-shade",
  always: "ring-1 ring-fur-shade",
  loading: "animate-pulse ring-1 ring-fur-shade",
};

/**
 * Mascot placeholder component: one API for the states used across the site
 * (real photo, CSS wiggle, animated loading fallback).
 * Presentation only, zero business logic.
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
  const showStaticImage = Boolean(src) && !imageFailed;

  return (
    <div
      className={`group/charlie relative shrink-0 overflow-hidden rounded-full bg-card shadow-sm ${FRAME_CLASS[animation]} ${SIZE_CLASS[size]} ${className}`}
      role={isLoading ? "status" : "img"}
      aria-busy={isLoading || undefined}
    >
      {showStaticImage && src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={SIZE_SOURCE[size]}
          className={`object-cover ${FACE_CLASS[animation]}`}
          onError={() => setImageFailed(true)}
          unoptimized={Boolean(src?.startsWith("/mascot/"))}
        />
      ) : (
        <span className={`flex size-full items-center justify-center p-2 ${FACE_CLASS[animation]}`}>
          <CharlieMascotFace className="size-full" />
        </span>
      )}

      {isLoading ? <span className="sr-only">Chargement de la mascotte…</span> : null}
      {!isLoading && !showStaticImage ? <span className="sr-only">{alt}</span> : null}
    </div>
  );
}
