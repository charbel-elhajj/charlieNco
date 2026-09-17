import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { SERVICES } from "@/data/services";
import { BUSINESS } from "@/data/site";
import { buildQuote } from "@/lib/quote";
import type { ServiceItem } from "@/types";

/** Loose but honest email check for a demo form. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STAY_ITEMS = SERVICES.filter((item) => item.kind === "stay");
const EXTRA_ITEMS = SERVICES.filter((item) => item.kind === "extra");

/** Exclusive formula: the first stay item (overnight) by default. */
const DEFAULT_STAY_ID = STAY_ITEMS[0].id;

function toOption(item: ServiceItem): ChoiceOption {
  return { value: item.id, label: item.name, description: `${item.price} € ${item.priceUnit}` };
}

const STAY_OPTIONS = STAY_ITEMS.map(toOption);
const EXTRA_OPTIONS = EXTRA_ITEMS.map(toOption);

export interface BookingRequestFormProps {
  readonly dogName: string;
}

/**
 * « Demande de réservation » (mock): date range, exclusive formula, à la carte
 * extras, and a live total computed by `buildQuote`. Submitting only flips a
 * local state — nothing leaves the browser in this demo.
 */
export function BookingRequestForm({ dogName }: BookingRequestFormProps) {
  const [stayId, setStayId] = useState(DEFAULT_STAY_ID);
  const [extraIds, setExtraIds] = useState<readonly string[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const quote = useMemo(() => buildQuote(stayId, extraIds, start, end), [stayId, extraIds, start, end]);
  const contactIsValid = ownerName.trim().length > 0 && EMAIL_PATTERN.test(ownerEmail.trim());
  const canSubmit = quote !== null && contactIsValid;

  const selectedStay = SERVICES.find((item) => item.id === stayId);

  if (isSubmitted && quote) {
    return (
      <div className="rounded-3xl bg-brand-soft p-6 ring-1 ring-fur-shade" role="status">
        <h3 className="text-lg font-bold text-brand">Demande prête à partir — en démo seulement</h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          Ceci est une maquette : aucune donnée n&apos;est envoyée. En production, la demande de{" "}
          {ownerName.trim() || "vous"} pour <strong className="text-bark">{dogName || "votre chien"}</strong>{" "}
          atterrirait chez {BUSINESS.founder}.
        </p>
        <dl className="mt-4 flex flex-col gap-1 text-sm text-bark">
          {quote.lines.map((line) => (
            <div key={line.item.id} className="flex items-baseline justify-between gap-4">
              <dt>
                {line.item.name}
                {line.units > 1 ? ` × ${line.units}` : ""}
              </dt>
              <dd className="font-semibold">
                {line.lineTotal} €
              </dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-solid border-fur-shade pt-2">
            <dt className="font-semibold">Total estimé</dt>
            <dd className="text-base font-bold text-brand">{quote.total} €</dd>
          </div>
        </dl>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => setIsSubmitted(false)}
          aria-label="Modifier la demande de réservation"
        >
          Modifier ma demande
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) setIsSubmitted(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="owner-name"
          label="Votre nom"
          value={ownerName}
          onChange={(event) => setOwnerName(event.target.value)}
          autoComplete="name"
          required
        />
        <TextField
          id="owner-email"
          label="Votre e-mail"
          type="email"
          value={ownerEmail}
          onChange={(event) => setOwnerEmail(event.target.value)}
          autoComplete="email"
          required
        />
        <TextField
          id="stay-start"
          label="Arrivée (date de début)"
          type="date"
          value={start}
          onChange={(event) => setStart(event.target.value)}
          required
        />
        <TextField
          id="stay-end"
          label="Retour (date de fin)"
          type="date"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          min={start || undefined}
          required
        />
      </div>

      <ChoiceGroup
        type="radio"
        name="stay-formula"
        legend="Formule de séjour (choix unique)"
        value={stayId}
        onSelect={setStayId}
        options={STAY_OPTIONS}
      />

      <ChoiceGroup
        type="checkbox"
        name="stay-extras"
        legend="Options à la carte (facultatif)"
        values={extraIds}
        onToggle={(id) =>
          setExtraIds((prev) =>
            prev.includes(id) ? prev.filter((extra) => extra !== id) : [...prev, id],
          )
        }
        options={EXTRA_OPTIONS}
      />

      <div className="rounded-3xl bg-card p-5 ring-1 ring-fur-shade" aria-live="polite">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          <Calculator className="size-4" aria-hidden focusable="false" />
          Estimation en direct
        </p>
        {quote ? (
          <dl className="mt-3 flex flex-col gap-1 text-sm">
            {quote.lines.map((line) => (
              <div key={line.item.id} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">
                  {line.item.name}
                  {line.units > 1 ? ` × ${line.units}` : ""}
                </dt>
                <dd className="font-semibold text-bark">{line.lineTotal} €</dd>
              </div>
            ))}
            <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-solid border-fur-shade pt-2">
              <dt className="font-semibold text-bark">Total estimé</dt>
              <dd className="text-base font-bold text-brand">{quote.total} €</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted">
            {selectedStay ? `Dates manquantes : la formule « ${selectedStay.name} » attend une période valide pour être chiffrée.` : "Choisissez une formule et des dates valides pour voir le prix."}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" disabled={!canSubmit}>
        Envoyer la demande (démo)
      </Button>
    </form>
  );
}
