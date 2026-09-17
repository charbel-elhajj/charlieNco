import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { BUSINESS } from "@/data/site";

export const metadata: Metadata = {
  title: `Espace interne (démo) — ${BUSINESS.legalName}`,
  description: `Aperçu interne de démonstration : capacité ${BUSINESS.maxDogsPerDay} chiens, fiches pensionnaires et factures Factur-X fictives.`,
};

/**
 * Internal dashboard mockup (Phase 4). No authentication on purpose: this is
 * a public demo route showing what Joséphine's future admin area would look
 * like. Every piece of data is mocked (see src/data/mock-bookings.ts).
 */
export default function AdminPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="admin-titre">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
          Espace interne — démonstration, données fictives
        </p>
        <h1
          id="admin-titre"
          className="mt-2 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
        >
          Le planning de la maison
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Capacité maîtrisée : jamais plus de {BUSINESS.maxDogsPerDay} chiens en même temps.
          Sélectionnez une date pour voir les pensionnaires du jour, leurs fiches santé et
          l&apos;aperçu de facture électronique. Aucune donnée ne quitte le navigateur.
        </p>
      </header>

      <div className="mt-10">
        <AdminDashboard />
      </div>
    </section>
  );
}
