import type { Metadata } from "next";

import { AdminSignInForm } from "@/components/admin/AdminSignInForm";
import { BUSINESS } from "@/data/site";

export const metadata: Metadata = {
  title: `Connexion — ${BUSINESS.legalName}`,
  robots: { index: false, follow: false },
};

/** Page de connexion publique de l'espace interne (hors boucle de protection). */
export default function AdminLoginPage() {
  return (
    <section
      className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-16 sm:px-6"
      aria-labelledby="login-titre"
    >
      <h1 id="login-titre" className="sr-only">
        Connexion à l&apos;espace interne
      </h1>
      <AdminSignInForm />
    </section>
  );
}
