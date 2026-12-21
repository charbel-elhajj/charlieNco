import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { DogDetailPanel } from "@/components/admin/DogDetailPanel";
import { BUSINESS } from "@/data/site";
import { requireAdminOrOwner } from "@/lib/auth-session";
import {
  toBookingView,
  toDogFormValues,
  toOwnerFormValues,
} from "@/lib/bookings.server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `Fiche pensionnaire — ${BUSINESS.legalName}`,
  description: "Fiche d'un pensionnaire : santé, famille, historique et modifications.",
};

/** Fiche d'un pensionnaire :historique, actions, édition. */
export default async function DogDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  await requireAdminOrOwner();

  const { id } = await params;
  const dog = await prisma.dog.findUnique({
    where: { id },
    include: {
      client: true,
      bookings: { orderBy: { startDate: "desc" } },
      _count: { select: { bookings: true } },
    },
  });
  if (!dog) notFound();

  const history = dog.bookings.map((booking) => toBookingView({ ...booking, dog }));

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6" aria-labelledby="dog-titre">
      <header>
        <Link
          href="/admin/dogs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-deep"
        >
          <ArrowLeft className="size-4" aria-hidden focusable="false" />
          Retour aux pensionnaires
        </Link>
        <h1
          id="dog-titre"
          className="mt-3 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
        >
          {dog.name}
          <span className="ml-2 text-base font-semibold text-muted">— {dog.breed}</span>
        </h1>
      </header>

      <div className="mt-10">
        <DogDetailPanel
          dogId={dog.id}
          dogName={dog.name}
          archived={Boolean(dog.archivedAt)}
          history={history}
          initialDog={toDogFormValues(dog)}
          initialOwner={toOwnerFormValues(dog.client)}
        />
      </div>
    </section>
  );
}
