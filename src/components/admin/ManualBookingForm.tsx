"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus } from "lucide-react";

import { createManualBooking, type ActionFeedback } from "@/actions/admin-bookings";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { SERVICES } from "@/data/services";
import type { ServiceItem } from "@/types";

const STAY_ITEMS = SERVICES.filter((item) => item.kind === "stay");
const EXTRA_ITEMS = SERVICES.filter((item) => item.kind === "extra");
const DEFAULT_STAY_ID = STAY_ITEMS[0].id;

function toOption(item: ServiceItem): ChoiceOption {
  return {
    value: item.id,
    label: item.name,
    description: `${item.price} € ${item.priceUnit}`,
  };
}
const STAY_OPTIONS = STAY_ITEMS.map(toOption);
const EXTRA_OPTIONS = EXTRA_ITEMS.map(toOption);

const STATUS_OPTIONS: readonly ChoiceOption[] = [
  { value: "confirmed", label: "Confirmer tout de suite", description: "Bloque la capacité immédiatement." },
  { value: "pending", label: "Garder en attente", description: "Sans impact sur le planning." },
];

/** Sélection simple des chiens existants (id + nom). */
export interface SelectableDog {
  readonly id: string;
  readonly name: string;
  readonly ownerName: string;
}

export interface ManualBookingFormProps {
  readonly dogs: readonly SelectableDog[];
}

/** Réservation manuelle (demande téléphonique) — même moteur de capacité que le public. */
export function ManualBookingForm({ dogs }: ManualBookingFormProps) {
  const [dogId, setDogId] = useState(dogs[0]?.id ?? "");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [stayId, setStayId] = useState(DEFAULT_STAY_ID);
  const [extraIds, setExtraIds] = useState<readonly string[]>([]);
  const [confirmNow, setConfirmNow] = useState(true);
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);
  const [isPending, startTransition] = useTransition();

  const canSubmit = dogId !== "" && /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && end >= start;

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit || isPending) return;
        startTransition(async () => {
          const result = await createManualBooking({
            dogId,
            startIso: start,
            endIso: end,
            stayId,
            extraIds,
            confirmNow,
            notes,
          });
          setFeedback(result);
          if (result.ok) {
            setStart("");
            setEnd("");
            setNotes("");
          }
        });
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="manual-dog" className="text-sm font-semibold text-bark">
          Pensionnaire
        </label>
        <select
          id="manual-dog"
          value={dogId}
          onChange={(event) => setDogId(event.target.value)}
          className="h-11 w-full rounded-2xl border border-solid border-fur-shade bg-card px-4 text-sm text-bark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        >
          {dogs.length === 0 ? <option value="">Aucun chien enregistré pour l&apos;instant</option> : null}
          {dogs.map((dog) => (
            <option key={dog.id} value={dog.id}>
              {dog.name} — {dog.ownerName}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="manual-start"
          label="Arrivée"
          type="date"
          value={start}
          onChange={(event) => setStart(event.target.value)}
          required
        />
        <TextField
          id="manual-end"
          label="Retour"
          type="date"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          min={start || undefined}
          required
        />
      </div>

      <ChoiceGroup
        type="radio"
        name="manual-stay"
        legend="Formule de séjour"
        value={stayId}
        onSelect={setStayId}
        options={STAY_OPTIONS}
      />

      <ChoiceGroup
        type="checkbox"
        name="manual-extras"
        legend="Options à la carte (facultatif)"
        values={extraIds}
        onToggle={(id) =>
          setExtraIds((prev) =>
            prev.includes(id) ? prev.filter((extra) => extra !== id) : [...prev, id],
          )
        }
        options={EXTRA_OPTIONS}
      />

      <ChoiceGroup
        type="radio"
        name="manual-status"
        legend="Statut à l'enregistrement"
        value={confirmNow ? "confirmed" : "pending"}
        onSelect={(value) => setConfirmNow(value === "confirmed")}
        options={STATUS_OPTIONS}
      />

      <TextAreaField
        id="manual-notes"
        label="Notes internes (facultatif)"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />

      {feedback && !feedback.ok ? (
        <p role="alert" className="text-sm font-medium text-terracotta">
          {feedback.message}
        </p>
      ) : null}

      <Button type="submit" disabled={!canSubmit || isPending}>
        <Plus className="size-4" aria-hidden focusable="false" />
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden focusable="false" />
        ) : null}
        Enregistrer la réservation
      </Button>

      {feedback?.ok ? (
        <p role="status" className="text-sm font-medium text-brand">
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
