"use client";

import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";

export interface ModalProps {
  /** Heading text; also the dialog's accessible name. */
  readonly title: string;
  readonly eyebrow?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

/**
 * Accessible modal used by the internal dashboard only (no portal library
 * needed for a single-view demo): role=dialog, aria-modal, Escape to close,
 * backdrop click to close, and autoFocus on the close button so the keyboard
 * never stays behind the overlay.
 */
export function Modal({ title, eyebrow, onClose, children }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-bark/40 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-card p-6 shadow-md ring-1 ring-fur-shade"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
                {eyebrow}
              </p>
            ) : null}
            <h2 id={titleId} className="mt-1 text-lg font-bold tracking-tight text-brand">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fermer la fenêtre"
            autoFocus
            onClick={onClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-solid border-fur-shade text-brand transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <X className="size-5" aria-hidden focusable="false" />
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
