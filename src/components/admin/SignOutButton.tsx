"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";

/** Bouton de déconnexion pour l'en-tête de l'espace interne. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <Button
      variant="secondary"
      onClick={handleSignOut}
      disabled={pending}
      aria-label="Se déconnecter de l'espace interne"
    >
      <LogOut className="size-4" aria-hidden />
      {pending ? "Déconnexion…" : "Se déconnecter"}
    </Button>
  );
}
