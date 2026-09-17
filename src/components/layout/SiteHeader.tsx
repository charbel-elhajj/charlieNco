"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { CHARLIE_AVATAR_ALT } from "@/components/mascot/CharlieAvatar";
import { MASCOT_BLOB_CLASS } from "@/components/mascot/CharlieMascotStage";
import { Button } from "@/components/ui/Button";
import { BUSINESS, HEADER_CTA, MASCOT_HEAD_SRC, PRIMARY_NAV_LINKS } from "@/data/site";

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleLabel = isMenuOpen ? "Fermer le menu" : "Ouvrir le menu";

  return (
    <header className="sticky top-0 z-50 border-b border-solid border-fur-shade bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="relative flex size-14 shrink-0 items-center justify-center transition-transform duration-300 hover:scale-110 hover:rotate-[10deg]">
            <span aria-hidden="true" className={`absolute -inset-1 ${MASCOT_BLOB_CLASS}`} />
            <Image
              src={MASCOT_HEAD_SRC}
              alt={CHARLIE_AVATAR_ALT}
              width={56}
              height={56}
              priority
              unoptimized
              className="relative z-10 h-12 w-12 shrink-0 object-contain select-none"
            />
          </span>
          <span className="flex flex-col text-left leading-tight">
            <span className="text-base font-bold tracking-tight text-brand">{BUSINESS.legalName}</span>
            <span className="text-xs text-muted">{BUSINESS.city} · {BUSINESS.department}</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-2 text-sm font-medium text-bark transition-colors hover:bg-brand-soft hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button href={HEADER_CTA.href} size="md">
            {HEADER_CTA.label}
          </Button>
        </div>

        <button
          type="button"
          aria-label={toggleLabel}
          aria-expanded={isMenuOpen}
          aria-controls="menu-mobile"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-solid border-fur-shade text-brand lg:hidden"
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {isMenuOpen ? (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale (mobile)"
          className="border-t border-solid border-fur-shade bg-cream px-4 pb-6 pt-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block rounded-2xl px-3 py-3 text-base font-medium text-bark hover:bg-brand-soft hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Button href={HEADER_CTA.href} size="lg" className="mt-4 w-full">
            {HEADER_CTA.label}
          </Button>
        </nav>
      ) : null}
    </header>
  );
}
