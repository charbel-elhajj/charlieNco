"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: { sitekey: string; callback: (token: string) => void },
      ) => string;
    };
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/turnstile/v0/api.js";

/**
 * Widget Cloudflare Turnstile. Ne s'affiche QUE si
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY est configurée ; sinon rien (le serveur
 * saute alors la vérification hors production).
 */
export function TurnstileWidget({
  onToken,
}: {
  readonly onToken: (token: string) => void;
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const holderRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (!siteKey || !holderRef.current) return;
    function renderWidget() {
      if (window.turnstile && holderRef.current) {
        window.turnstile.render(holderRef.current, {
          sitekey: siteKey as string,
          callback: (token: string) => onTokenRef.current(token),
        });
      } else {
        setFailed(true);
      }
    }
    if (window.turnstile) {
      renderWidget();
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);
  }, [siteKey]);

  if (!siteKey) return null;

  if (failed) {
    return (
      <p role="alert" className="text-sm font-medium text-terracotta">
        Vérification anti-robot indisponible. Contactez-nous directement.
      </p>
    );
  }

  return (
    <div
      ref={holderRef}
      role="group"
      aria-label="Vérification anti-robot"
      className="min-h-11"
    />
  );
}
