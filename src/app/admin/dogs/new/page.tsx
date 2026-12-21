import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DogForm } from "@/components/admin/DogForm";
import { BUSINESS } from "@/data/site";
import { requireAdminOrOwner } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `Nouveau pensionnaire — ${BUSINESS.legalName}`,
  description: "Créer la fiche d'un chien (et sa famille au besoin), hors réservation.",
};

/** Création « à la volée » d'un pensionnaire, sans passer par /eligibilite. */
export default async function NewDogPage() {
  await requireAdminOrOwner();

  const clients = await prisma.client.findMany({
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const options = clients.map((client) => ({
    value: client.id,
    label: `${client.lastName} ${client.firstName} — ${client.email}`,
  }));

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6" aria-labelledby="new-dog-titre">
      <header>
        <Link
          href="/admin/dogs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-deep"
        >
          <ArrowLeft className="size-4" aria-hidden focusable="false" />
          Retour aux pensionnaires
        </Link>
        <h1
          id="new-dog-titre"
          className="mt-3 text-2xl font-bold tracking-tight text-brand sm:text-3xl"
        >
          Nouveau pensionnaire
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Les champs sont identiques au formulaire public : mêmes vaccins exigés,
          mêmes validations. Un nouveau client peut être créé au passage, ou l&apos;on rattache
          le chien à une famille déjà enregistrée.
        </p>
      </header>

      <div className="mt-10">
        <DogForm mode="create" clients={options} />
      </div>
    </section>
  );
}
