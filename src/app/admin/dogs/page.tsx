import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";

import { DogsManager } from "@/components/admin/DogsManager";
import { BUSINESS } from "@/data/site";
import { requireAdminOrOwner } from "@/lib/auth-session";
import { toDogListItem } from "@/lib/bookings.server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `Pensionnaires — ${BUSINESS.legalName}`,
  description: "Fiches des chiens accueillis : recherche, création, archivage.",
};

/** Liste de tous les pensionnaires (actifs ; archives accessibles au toggle). */
export default async function DogsPage() {
  await requireAdminOrOwner();

  const rows = await prisma.dog.findMany({
    include: { client: true, _count: { select: { bookings: true } } },
    orderBy: [
      { archivedAt: { sort: "asc", nulls: "first" } },
      { name: "asc" },
    ],
  });
  const items = rows.map(toDogListItem);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="dogs-titre">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-2xl">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-deep"
          >
            <ArrowLeft className="size-4" aria-hidden focusable="false" />
            Retour au planning
          </Link>
          <h1
            id="dogs-titre"
            className="mt-3 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
          >
            Les pensionnaires
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            Créez, complétez ou archivez les fiches des chiens accueillis. Un chien archivé
            disparaît des listes actives mais conserve tout son historique ; la suppression
            définitive n&apos;est possible qu&apos;en l&apos;absence de séjour enregistré.
          </p>
        </div>
        <Link
          href="/admin/dogs/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-cream transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <UserPlus className="size-4" aria-hidden focusable="false" />
          Ajouter un chien
        </Link>
      </header>

      <div className="mt-10">
        <DogsManager items={items} />
      </div>
    </section>
  );
}
