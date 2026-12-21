import "server-only";

export interface TurnstileResult {
  /** true = la vérification est considérée passée (token valide, ou skip autorisé en dev). */
  readonly ok: boolean;
  /** true si la vérification a été sautée (aucune clé secrète configurée, hors production). */
  readonly skipped: boolean;
  readonly message?: string;
}

/**
 * Vérification Cloudflare Turnstile côté serveur.
 * • Pas de TURNSTILE_SECRET_KEY en production → échec (fail closed).
 * • Pas de clé en local → skip assumé, avec warning en log.
 * • Clé configurée → le token doit être valide, sinon rejet.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[turnstile] TURNSTILE_SECRET_KEY absente en production — vérification impossible, demande rejetée.",
      );
      return {
        ok: false,
        skipped: false,
        message: "Vérification anti-robot indisponible. Réessayez plus tard.",
      };
    }
    console.warn(
      "[turnstile] TURNSTILE_SECRET_KEY absente — vérification sautée (local uniquement).",
    );
    return { ok: true, skipped: true };
  }

  if (!token || token.trim().length === 0) {
    return {
      ok: false,
      skipped: false,
      message: "Merci de compléter la vérification anti-robot.",
    };
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ secret, response: token }),
      },
    );
    const payload = (await response.json()) as { success: boolean };
    if (!payload.success) {
      return {
        ok: false,
        skipped: false,
        message: "Vérification anti-robot échouée. Réessayez.",
      };
    }
    return { ok: true, skipped: false };
  } catch (error) {
    console.error("[turnstile] Erreur de vérification siteverify :", error);
    return {
      ok: false,
      skipped: false,
      message: "Vérification anti-robot indisponible. Réessayez plus tard.",
    };
  }
}
