"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Step = "credentials" | "totp" | "backup";

const INPUT_CLASS =
  "h-11 w-full rounded-2xl border border-solid border-fur-shade bg-cream px-4 text-sm text-bark outline-none transition-colors focus:border-brand";

/**
 * Connexion à l'espace interne : e-mail + mot de passe, puis code
 * d'authentification à 6 chiffres (TOTP) ou code de secours à usage unique.
 */
export function AdminSignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<Step>("credentials");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function signedIn() {
    router.replace("/admin");
    router.refresh();
  }

  async function handleSignIn(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const res = await authClient.signIn.email({ email, password });
    setPending(false);
    if (res.error) {
      setError(
        res.error.status === 429
          ? "Trop de tentatives. Patientez une minute, puis réessayez."
          : "Adresse e-mail ou mot de passe incorrect.",
      );
      return;
    }
    const payload = res.data as { twoFactorRedirect?: boolean } | undefined;
    if (payload?.twoFactorRedirect) {
      setStep("totp");
      return;
    }
    signedIn();
  }

  async function handleVerify(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const res =
      step === "totp"
        ? await authClient.twoFactor.verifyTotp({ code })
        : await authClient.twoFactor.verifyBackupCode({ code });
    setPending(false);
    if (res.error) {
      setError(
        step === "totp"
          ? "Code invalide ou expiré. Vérifiez votre application et réessayez."
          : "Code de secours invalide ou déjà utilisé.",
      );
      return;
    }
    signedIn();
  }

  if (step === "credentials") {
    return (
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-bold tracking-tight text-brand">
          Portail de la maison
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Accès réservé. Aucun compte&nbsp;? Frappez à la porte de
          Joséphine&nbsp;: c&apos;est elle qui ouvre.
        </p>
        <form onSubmit={handleSignIn} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-bark">
            Adresse e-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-bark">
            Mot de passe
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
          {error ? (
            <p role="alert" className="text-sm font-medium text-terracotta">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Connexion…" : "Se connecter"}
          </Button>
        </form>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <h2 className="text-lg font-bold tracking-tight text-brand">
        Dernier verrou
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted">
        {step === "totp"
          ? "Saisissez le code à 6 chiffres de votre application d'authentification."
          : "Saisissez l'un de vos codes de secours à usage unique."}
      </p>
      <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-bark">
          {step === "totp" ? "Code de vérification" : "Code de secours"}
          <input
            name="code"
            inputMode={step === "totp" ? "numeric" : "text"}
            autoComplete="one-time-code"
            autoFocus
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={`${INPUT_CLASS} font-mono tracking-widest`}
          />
        </label>
        {error ? (
          <p role="alert" className="text-sm font-medium text-terracotta">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending || code.trim().length === 0} className="mt-2 w-full">
          {pending ? "Vérification…" : "Valider"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setStep(step === "totp" ? "backup" : "totp");
            setError(null);
            setCode("");
          }}
        >
          {step === "totp"
            ? "Utiliser un code de secours"
            : "Revenir au code à 6 chiffres"}
        </Button>
      </form>
    </Card>
  );
}
