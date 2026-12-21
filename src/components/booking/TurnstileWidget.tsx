"use client";

import { useEffect, useRef, useState } from "react";

/** Mode explicite : c'est nous qui render(), jamais le script automatiquement. */
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileRenderOptions {
  sitekey: string;
  language: "fr";
  appearance: "always";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": (code?: string | number) => void;
}

interface TurnstileApi {
  render: (element: HTMLElement, options: TurnstileRenderOptions) => string;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

// Garde au niveau module : le script officiel n'est injecté qu'une seule fois
// par page, même en Strict Mode (double montage) ou quand le parent remonte le
// widget après un échec d'envoi.
let apiPromise: Promise<TurnstileApi> | null = null;

function loadTurnstileApi(): Promise<TurnstileApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("[turnstile] appelé hors navigateur."));
  }
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!apiPromise) {
    apiPromise = new Promise<TurnstileApi>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => {
        if (window.turnstile) {
          resolve(window.turnstile);
        } else {
          apiPromise = null;
          reject(
            new Error(
              "[turnstile] api.js chargé mais window.turnstile reste absent.",
            ),
          );
        }
      };
      script.onerror = () => {
        apiPromise = null;
        reject(
          new Error(
            "[turnstile] impossible de charger challenges.cloudflare.com (bloqueur de pub, réseau ou CSP).",
          ),
        );
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

/**
 * Widget Cloudflare Turnstile (mode géré, interface en français). Ne s'affiche
 * QUE si NEXT_PUBLIC_TURNSTILE_SITE_KEY est configurée ; sinon rien (le
 * serveur saute alors la vérification hors production uniquement).
 */
export function TurnstileWidget({
  onToken,
}: {
  readonly onToken: (token: string) => void;
}) {
  // Accès statique obligatoire : Next inline cette valeur au build.
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const holderRef = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  // Synchroniser le callback sans réécrire une ref pendant le rendu
  // (règle react-hooks/refs) : l'effet s'exécute après chaque changement.
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!siteKey) {
      console.error(
        "[turnstile] NEXT_PUBLIC_TURNSTILE_SITE_KEY absente : la vérification anti-robot est désactivée côté client.",
      );
      return;
    }
    let cancelled = false;
    let widgetId: string | undefined;

    loadTurnstileApi()
      .then((api) => {
        if (cancelled || !holderRef.current) return;
        widgetId = api.render(holderRef.current, {
          sitekey: siteKey,
          language: "fr",
          appearance: "always",
          callback: (token) => onTokenRef.current(token),
          "expired-callback": () => {
            console.error(
              "[turnstile] le jeton a expiré : un nouveau défi sera monté.",
            );
            // Jeton vide → le parent remonte un widget neuf (nonce + 1).
            onTokenRef.current("");
          },
          "error-callback": (code) => {
            console.error(
              "[turnstile] error-callback Cloudflare, code signalé :",
              code,
            );
            setFailed(true);
          },
        });
      })
      .catch((error: unknown) => {
        console.error("[turnstile] échec du chargement de l'API :", error);
        setFailed(true);
      });

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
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
