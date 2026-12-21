"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SignOutButton } from "@/components/admin/SignOutButton";

const INPUT_CLASS =
  "h-11 w-full rounded-2xl border border-solid border-fur-shade bg-cream px-4 text-sm text-bark outline-none transition-colors focus:border-brand";

/** Extrait la secret base32 du flux OTPAuth pour la saisie manuelle. */
function secretFromTotpUri(totpUri: string): string | null {
  try {
    return new URL(totpUri).searchParams.get("secret");
  } catch {
    return null;
  }
}

/**
 * Sécurité du compte : activation / désactivation de la double
 * authentification TOTP, QR code, secret manuel et codes de secours.
 */
export function SecurityPanel({
  email,
  enabled: initiallyEnabled,
}: {
  readonly email: string;
  readonly enabled: boolean;
}) {
  const [enabled, setEnabled] = useState(initiallyEnabled);
  const [password, setPassword] = useState("");
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<readonly string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleEnable(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const res = await authClient.twoFactor.enable({ password });
    setPending(false);
    if (res.error) {
      setError("Impossible d'activer la double authentification. Vérifiez votre mot de passe.");
      return;
    }
    const data = res.data as
      | { totpURI?: string; backupCodes?: readonly string[] }
      | undefined;
    setTotpUri(data?.totpURI ?? null);
    setBackupCodes(data?.backupCodes ?? []);
    setEnabled(true);
    setPassword("");
  }

  async function handleDisable() {
    setPending(true);
    setError(null);
    const res = await authClient.twoFactor.disable({ password });
    setPending(false);
    if (res.error) {
      setError("Impossible de désactiver la double authentification. Vérifiez votre mot de passe.");
      return;
    }
    setEnabled(false);
    setTotpUri(null);
    setBackupCodes([]);
    setPassword("");
  }

  const secret = totpUri ? secretFromTotpUri(totpUri) : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <Card>
        <h2 className="text-lg font-bold tracking-tight text-brand">
          Double authentification
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted" role="status">
          {enabled
            ? "Protection renforcée : un code à 6 chiffres est demandé à chaque connexion."
            : "Recommandé : activez la double authentification pour protéger la maison."}
        </p>

        {error ? (
          <p role="alert" className="mt-4 text-sm font-medium text-terracotta">
            {error}
          </p>
        ) : null}

        {!enabled ? (
          <form onSubmit={handleEnable} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-bark">
              Mot de passe actuel
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Activation…" : "Activer la double authentification"}
            </Button>
          </form>
        ) : (
          <div className="mt-6">
            <Button variant="secondary" onClick={handleDisable} disabled={pending}>
              {pending ? "Traitement…" : "Désactiver la double authentification"}
            </Button>
          </div>
        )}

        {totpUri ? (
          <div className="mt-6 flex flex-col items-center gap-4 border-t border-solid border-fur-shade pt-6 text-center sm:flex-row sm:items-center sm:text-left">
            <QRCodeSVG value={totpUri} size={168} className="rounded-2xl bg-white p-2" />
            <div className="text-sm leading-6 text-muted">
              <p className="font-semibold text-bark">
                Scannez ce flux avec votre application d&apos;authentification.
              </p>
              <p className="mt-2">
                À la main, secret&nbsp;:{" "}
                <code className="break-all font-mono text-xs text-bark">
                  {secret ?? "indisponible"}
                </code>
              </p>
            </div>
          </div>
        ) : null}

        {backupCodes.length > 0 ? (
          <div className="mt-6 border-t border-solid border-fur-shade pt-6">
            <p className="text-sm font-semibold text-bark">
              Codes de secours — à conserver hors ligne. Ils ne s&apos;affichent
              qu&apos;une seule fois.
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm text-bark sm:grid-cols-3">
              {backupCodes.map((backupCode) => (
                <li key={backupCode}>{backupCode}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>

      <Card className="flex flex-col justify-between gap-6">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-brand">
            Compte connecté
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Connecté en tant que{" "}
            <span className="font-semibold text-bark">{email}</span>.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <SignOutButton />
        </div>
      </Card>
    </div>
  );
}
