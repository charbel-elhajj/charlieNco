"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  CalendarX,
  LoaderCircle,
  Trash2,
} from "lucide-react";

import { archiveDog, deleteDog, restoreDog } from "@/actions/dogs";
import { DogForm } from "@/components/admin/DogForm";
import { Modal } from "@/components/ui/Modal";
import { formatEuro, formatLongFrDate } from "@/lib/format";
import type { DogFormValues, LiveBookingView, OwnerFormValues } from "@/types";

export interface DogDetailPanelProps {
  readonly dogId: string;
  readonly dogName: string;
  readonly archived: boolean;
  readonly history: readonly LiveBookingView[];
  readonly initialDog: DogFormValues;
  readonly initialOwner: OwnerFormValues;
}

/**
 * Fiche complète d'un pensionnaire : historique des séjours, actions
 * archive/restauration/suppression, puis le formulaire d'édition (chien +
 * famille). La suppression dure est bloquée côté serveur dès qu'un séjour
 * existe — l'UI l'explique plutôt que de cacher le bouton.
 */
export function DogDetailPanel(props: DogDetailPanelProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  const busy = isPending ? " (en cours…)" : "";

  function run(action: () => Promise<{ ok: boolean; message: string }>, exitOnOk = false) {
    startTransition(async () => {
      const result = await action();
      if (result.ok && exitOnOk) {
        router.push("/admin/dogs");
        router.refresh();
        return;
      }
      setFeedback(result.message);
      if (result.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-8">
      {props.archived ? (
        <p className="flex items-center gap-2 rounded-3xl bg-card p-4 text-sm font-semibold text-terracotta ring-1 ring-fur-shade">
          <AlertTriangle className="size-4 shrink-0" aria-hidden focusable="false" />
          Fiche archivée : ce pensionnaire n&apos;apparaît plus dans la liste active.
          {busy}
        </p>
      ) : null}

      <section aria-labelledby="historique-titre" className="flex flex-col gap-3">
        <h2 id="historique-titre" className="text-lg font-bold tracking-tight text-brand">
          Historique des séjours
        </h2>
        {props.history.length === 0 ? (
          <p className="rounded-3xl bg-card p-6 text-sm leading-6 text-muted ring-1 ring-fur-shade">
            <CalendarX className="mb-2 size-5 text-terracotta" aria-hidden focusable="false" />
            Aucun séjour enregistré pour ce chien pour l&apos;instant.
          </p>
        ) : (
          <ul className="flex list-none flex-col gap-2 p-0">
            {props.history.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-fur-shade"
              >
                <span className="font-semibold text-bark">
                  {booking.stayLabel}
                  <span className="font-normal text-muted">
                    {" — du "}
                    {formatLongFrDate(booking.startIso)}
                    {" au "}
                    {formatLongFrDate(booking.endIso)}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {booking.status === "PENDING"
                      ? "En attente"
                      : booking.status === "CONFIRMED"
                        ? "Confirmé"
                        : booking.status === "REJECTED"
                          ? "Refusé"
                          : "Annulé"}
                  </span>
                  <span className="font-semibold text-brand">{formatEuro(booking.totalPriceCents / 100)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Actions sur la fiche" className="flex flex-wrap items-center gap-2">
        {props.archived ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => restoreDog(props.dogId))}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-brand/90 disabled:opacity-50"
          >
            <ArchiveRestore className="size-4" aria-hidden focusable="false" />
            Réactiver la fiche
          </button>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => archiveDog(props.dogId))}
            className="inline-flex items-center gap-1.5 rounded-full border border-solid border-fur-shade px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft disabled:opacity-50"
          >
            <Archive className="size-4" aria-hidden focusable="false" />
            Archiver la fiche
          </button>
        )}
        <button
          type="button"
          disabled={isPending}
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-solid border-fur-shade px-4 py-2 text-sm font-semibold text-terracotta transition-colors hover:bg-cream disabled:opacity-50"
        >
          <Trash2 className="size-4" aria-hidden focusable="false" />
          Supprimer définitivement
        </button>
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin text-muted" aria-hidden focusable="false" />
        ) : null}
      </section>

      {feedback ? (
        <p role="status" className="text-sm font-medium text-brand">
          {feedback}
        </p>
      ) : null}

      {confirmDelete ? (
        <Modal
          eyebrow="Dernière étape"
          title={`Supprimer définitivement ${props.dogName} ?`}
          onClose={() => setConfirmDelete(false)}
        >
          <p className="text-sm leading-6 text-muted">
            La suppression définitive n&apos;est possible que si ce chien n&apos;a aucun
            séjour enregistré — sinon l&apos;opération sera refusée et l&apos;archivage
            s&apos;imposera. Cette action est irréversible.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setConfirmDelete(false);
                run(() => deleteDog(props.dogId), true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-terracotta/90 disabled:opacity-50"
            >
              <Trash2 className="size-4" aria-hidden focusable="false" />
              Oui, supprimer
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="inline-flex items-center rounded-full border border-solid border-fur-shade px-4 py-2 text-sm font-semibold text-bark transition-colors hover:bg-cream"
            >
              Annuler
            </button>
          </div>
        </Modal>
      ) : null}

      <section aria-labelledby="edition-titre">
        <h2 id="edition-titre" className="text-lg font-bold tracking-tight text-brand">
          Modifier la fiche
        </h2>
        <div className="mt-4">
          <DogForm
            mode="edit"
            dogId={props.dogId}
            clients={[]}
            initialDog={props.initialDog}
            initialOwner={props.initialOwner}
          />
        </div>
      </section>
    </div>
  );
}
