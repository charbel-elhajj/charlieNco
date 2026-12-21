import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SecurityPanel } from "@/components/admin/SecurityPanel";
import { BUSINESS } from "@/data/site";
import { requireAdminOrOwner } from "@/lib/auth-session";

export const metadata: Metadata = {
  title: `Sécurité du compte — ${BUSINESS.legalName}`,
  robots: { index: false, follow: false },
};

/** Gestion TOTP + codes de secours pour le compte connecté (admin/owner). */
export default async function AdminSecurityPage() {
  const session = await requireAdminOrOwner();

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="security-titre">
      <header className="max-w-2xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-brand-deep"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Retour au planning
        </Link>
        <h1
          id="security-titre"
          className="mt-4 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
        >
          Sécurité du compte
        </h1>
      </header>

      <div className="mt-10">
        <SecurityPanel
          email={session.user.email}
          enabled={session.user.twoFactorEnabled === true}
        />
      </div>
    </section>
  );
}
