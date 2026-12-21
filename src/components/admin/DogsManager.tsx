"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, ArchiveRestore, Search } from "lucide-react";

import type { DogListItem } from "@/types";

/**
 * Liste filtrable des pensionnaires. Le filtrage est volontairement côté
 * client : la liste complète est déjà chargée côté serveur, inutile de
 * renvoyer une requête pour quelques dizaines de fiches.
 */
export function DogsManager({ items }: { readonly items: readonly DogListItem[] }) {
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (item.archived !== showArchived) return false;
      if (!needle) return true;
      return [item.name, item.breed, item.owner.name, item.owner.email, item.owner.phone]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, query, showArchived]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
            focusable="false"
          />
          <input
            id="dog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nom du chien, race, propriétaire, e-mail, téléphone…"
            aria-label="Rechercher un pensionnaire"
            className="h-11 w-full rounded-full border border-solid border-fur-shade bg-card py-2 pl-10 pr-4 text-sm text-bark placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowArchived((previous) => !previous)}
          aria-pressed={showArchived}
          className={`inline-flex h-11 items-center gap-2 rounded-full border border-solid px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
            showArchived
              ? "border-brand bg-brand-soft text-brand"
              : "border-fur-shade bg-card text-brand hover:border-brand/50"
          }`}
        >
          {showArchived ? (
            <ArchiveRestore className="size-4" aria-hidden focusable="false" />
          ) : (
            <Archive className="size-4" aria-hidden focusable="false" />
          )}
          {showArchived ? "Fiches archivées" : "Voir les archives"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-3xl bg-card p-8 text-center text-sm leading-6 text-muted ring-1 ring-fur-shade">
          {showArchived
            ? "Aucune fiche archivée pour le moment."
            : "Aucun pensionnaire ne correspond à cette recherche."}
        </p>
      ) : (
        <ul className="grid list-none gap-4 p-0 sm:grid-cols-2">
          {filtered.map((item) => (
            <li key={item.id}>
              <Link
                href={`/admin/dogs/${item.id}`}
                className="flex h-full flex-col gap-1.5 rounded-3xl bg-card p-5 ring-1 ring-fur-shade transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-base font-bold tracking-tight text-brand">
                    {item.name}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {item.archived ? "Archivé" : `${item.bookingCount} séjour(s)`}
                  </span>
                </span>
                <span className="text-sm text-muted">{item.breed}</span>
                <span className="mt-1 text-sm leading-6 text-bark">
                  {item.owner.name}
                  <span className="text-muted"> — {item.owner.phone}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
