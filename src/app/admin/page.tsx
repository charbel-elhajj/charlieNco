import type { Metadata } from "next";
import Link from "next/link";
import { PawPrint, ShieldCheck } from "lucide-react";

import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { BUSINESS } from "@/data/site";
import { requireAdminOrOwner } from "@/lib/auth-session";
import { toBookingView } from "@/lib/bookings.server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `Espace interne — ${BUSINESS.legalName}`,
  description: `Espace interne réservé : capacité ${BUSINESS.maxDogsPerDay} chiens, fiches pensionnaires et demandes en attente.`,
};

/**
 * Espace interne de Joséphine. Authentification Better Auth + rôle admin/owner
 * vérifiés côté serveur (requireAdminOrOwner) ; le planning affiche désormais
 * les vraies réservations, fiches clients et chiens stockés dans PostgreSQL.
 */
export default async function AdminPage() {
  const session = await requireAdminOrOwner();

  const [bookingRows, dogRows] = await Promise.all([
    prisma.booking.findMany({
      include: { dog: { include: { client: true } } },
      orderBy: { startDate: "asc" },
    }),
    prisma.dog.findMany({
      include: { client: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const bookings = bookingRows.map(toBookingView);
  // Seuls les chiens actifs restent proposées à la réservation manuelle.
  const dogs = dogRows
    .filter((dog) => !dog.archivedAt)
    .map((dog) => ({
      id: dog.id,
      name: dog.name,
      ownerName: `${dog.client.firstName} ${dog.client.lastName}`.trim(),
    }));

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="admin-titre">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
            Espace interne — accès restreint
          </p>
          <h1
            id="admin-titre"
            className="mt-2 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
          >
            Le planning de la maison
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            Capacité maîtrisée : jamais plus de {BUSINESS.maxDogsPerDay} chiens en même temps.
            Sélectionnez une date pour voir les pensionnaires du jour et leurs fiches ; les
            nouvelles demandes arrivent dans la file en attente. Connectée en tant que{" "}
            <span className="font-semibold text-bark">{session.user.email}</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/dogs"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-solid border-brand/25 bg-card px-4 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <PawPrint className="size-4" aria-hidden />
            Pensionnaires
          </Link>
          <Link
            href="/admin/security"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-solid border-brand/25 bg-card px-4 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <ShieldCheck className="size-4" aria-hidden />
            Sécurité du compte
          </Link>
          <SignOutButton />
        </div>
      </header>

      <div className="mt-10">
        <AdminDashboard bookings={bookings} dogs={dogs} />
      </div>
    </section>
  );
}
