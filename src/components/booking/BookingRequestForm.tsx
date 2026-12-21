"use client";

import { useMemo, useState, useTransition } from "react";
import { Calculator, LoaderCircle } from "lucide-react";

import { submitBookingRequest, type ActionFeedback } from "@/actions/bookings";
import { Button } from "@/components/ui/Button";
import { TurnstileWidget } from "@/components/booking/TurnstileWidget";
import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { SERVICES } from "@/data/services";
import { toIsoDate } from "@/lib/capacity";
import { buildQuote } from "@/lib/quote";
import type { DogProfileForm, ServiceItem, YesNo } from "@/types";

/** Loose but honest email check for the form (re-validated on the server). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STAY_ITEMS = SERVICES.filter((item) => item.kind === "stay");
const EXTRA_ITEMS = SERVICES.filter((item) => item.kind === "extra");

/** Exclusive formula: the first stay item (overnight) by default. */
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

const NEUTER_OPTIONS: readonly ChoiceOption[] = [
  { value: "yes", label: "Oui, stérilisé(e)" },
  { value: "no", label: "Non" },
];

export interface BookingRequestFormProps {
  /** Step-1 profile collected by the wizard (nom, race, poids…). */
  readonly profile: DogProfileForm;
}

/**
 * « Demande de réservation » réelle : date range, formule exclusive, extras,
 * total en direct (`buildQuote`), puis envoi au serveur via l'action
 * `submitBookingRequest` (Zod + Turnstile + capacité + e-mails côté serveur).
 */
export function BookingRequestForm({ profile }: BookingRequestFormProps) {
  const [stayId, setStayId] = useState(DEFAULT_STAY_ID);
  const [extraIds, setExtraIds] = useState<readonly string[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [neutered, setNeutered] = useState<YesNo>("yes");
  const [sociabilityNotes, setSociabilityNotes] = useState("");
  const [medicalNotes, setMedicalNotes] = useState("");
  const [kennelCoughIso, setKennelCoughIso] = useState("");
  const [rabiesIso, setRabiesIso] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [feedback, setFeedback] = useState<ActionFeedback | null>(null);
  const [isPending, startTransition] = useTransition();

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const today = toIsoDate(new Date());

  const quote = useMemo(
    () => buildQuote(stayId, extraIds, start, end),
    [stayId, extraIds, start, end],
  );

  const contactIsValid =
    ownerName.trim().length > 0 &&
    EMAIL_PATTERN.test(ownerEmail.trim()) &&
    phone.trim().length > 0 &&
    address.trim().length > 0;
  const emergencyIsValid =
    emergencyName.trim().length > 0 && emergencyPhone.trim().length > 0;
  const vaccinesAreValid = /^\d{4}-\d{2}-\d{2}$/.test(kennelCoughIso);
  const captchaIsReady = !turnstileSiteKey || turnstileToken.length > 0;
  const canSubmit =
    quote !== null &&
    contactIsValid &&
    emergencyIsValid &&
    vaccinesAreValid &&
    captchaIsReady;

  // Le jeton Turnstile est à usage unique : après un échec d'envoi (capacité
  // pleine, validation serveur…), on remonte un widget neuf via un nouveau clé.
  function resetCaptcha() {
    setTurnstileToken("");
    setCaptchaKey((key) => key + 1);
  }

  const dogName = profile.dogName.trim();
  const selectedStay = SERVICES.find((item) => item.id === stayId);

  if (feedback?.ok && quote) {
    return (
      <div
        className="rounded-3xl bg-brand-soft p-6 ring-1 ring-fur-shade"
        role="status"
      >
        <h3 className="text-lg font-bold text-brand">Demande envoyée</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{feedback.message}</p>
        <dl className="mt-4 flex flex-col gap-1 text-sm text-bark">
          {quote.lines.map((line) => (
            <div
              key={line.item.id}
              className="flex items-baseline justify-between gap-4"
            >
              <dt>
                {line.item.name}
                {line.units > 1 ? ` × ${line.units}` : ""}
              </dt>
              <dd className="font-semibold">{line.lineTotal} €</dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-solid border-fur-shade pt-2">
            <dt className="font-semibold">Total estimé</dt>
            <dd className="text-base font-bold text-brand">{quote.total} €</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit || isPending) return;
        startTransition(async () => {
          const result = await submitBookingRequest({
            ownerName: ownerName.trim(),
            ownerEmail: ownerEmail.trim(),
            phone: phone.trim(),
            address: address.trim(),
            emergencyContactName: emergencyName.trim(),
            emergencyContactPhone: emergencyPhone.trim(),
            dogName,
            breed: profile.breed.trim(),
            weightKg: profile.weightKg,
            isNeutered: neutered === "yes",
            sociabilityNotes: sociabilityNotes.trim(),
            medicalNotes: medicalNotes.trim(),
            kennelCoughIso,
            rabiesIso: rabiesIso || undefined,
            startIso: start,
            endIso: end,
            stayId,
            extraIds: [...extraIds],
            turnstileToken: turnstileToken || undefined,
          });
          if (!result.ok) resetCaptcha();
          setFeedback(result);
        });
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
          id="owner-phone"
          label="Votre téléphone"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          autoComplete="tel"
          required
        />
        <TextField
          id="owner-address"
          label="Votre adresse"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          autoComplete="street-address"
          required
        />
        <TextField
          id="emergency-name"
          label="Contact d'urgence (nom)"
          hint="Une personne à prévenir en cas de pépin, en plus de vous."
          value={emergencyName}
          onChange={(event) => setEmergencyName(event.target.value)}
          required
        />
        <TextField
          id="emergency-phone"
          label="Contact d'urgence (téléphone)"
          type="tel"
          value={emergencyPhone}
          onChange={(event) => setEmergencyPhone(event.target.value)}
          required
        />
      </div>

      <fieldset className="flex flex-col gap-4 border-0 p-0">
        <legend className="text-sm font-semibold text-bark">
          Vaccins de {dogName || "votre chien"}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="kennel-cough-expiry"
            label="Vaccin toux du chenil — valide jusqu'au"
            type="date"
            value={kennelCoughIso}
            onChange={(event) => setKennelCoughIso(event.target.value)}
            required
          />
          <TextField
            id="rabies-expiry"
            label="Vaccin rage — valide jusqu'au (facultatif)"
            type="date"
            value={rabiesIso}
            onChange={(event) => setRabiesIso(event.target.value)}
          />
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="stay-start"
          label="Arrivée (date de début)"
          type="date"
          value={start}
          onChange={(event) => setStart(event.target.value)}
          min={today}
          required
        />
        <TextField
          id="stay-end"
          label="Retour (date de fin)"
          type="date"
          value={end}
          onChange={(event) => setEnd(event.target.value)}
          min={start || today}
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
            prev.includes(id)
              ? prev.filter((extra) => extra !== id)
              : [...prev, id],
          )
        }
        options={EXTRA_OPTIONS}
      />

      <ChoiceGroup
        type="radio"
        name="dog-neutered"
        legend="Stérilisation (choix unique)"
        value={neutered}
        onSelect={(value) => setNeutered(value as YesNo)}
        options={NEUTER_OPTIONS}
      />

      <TextAreaField
        id="dog-sociability"
        label="Habitudes de jeu et de vie (facultatif)"
        hint="Comment votre chien vit-il en groupe, à la maison ?"
        value={sociabilityNotes}
        onChange={(event) => setSociabilityNotes(event.target.value)}
      />
      <TextAreaField
        id="dog-medical"
        label="Santé, traitement en cours (facultatif)"
        value={medicalNotes}
        onChange={(event) => setMedicalNotes(event.target.value)}
      />

      <div
        className="rounded-3xl bg-card p-5 ring-1 ring-fur-shade"
        aria-live="polite"
      >
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          <Calculator className="size-4" aria-hidden focusable="false" />
          Estimation en direct
        </p>
        {quote ? (
          <dl className="mt-3 flex flex-col gap-1 text-sm">
            {quote.lines.map((line) => (
              <div
                key={line.item.id}
                className="flex items-baseline justify-between gap-4"
              >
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
            {selectedStay
              ? `Dates manquantes : la formule « ${selectedStay.name} » attend une période valide pour être chiffrée.`
              : "Choisissez une formule et des dates valides pour voir le prix."}
          </p>
        )}
      </div>

      {turnstileSiteKey ? (
        <TurnstileWidget
          key={captchaKey}
          onToken={(token) => {
            // Jeton vide = expiré/effacé : resetCaptcha remonte un défi neuf.
            if (token.length > 0) setTurnstileToken(token);
            else resetCaptcha();
          }}
        />
      ) : null}

      {feedback && !feedback.ok ? (
        <p role="alert" className="text-sm font-medium text-terracotta">
          {feedback.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={!canSubmit || isPending}>
        {isPending ? (
          <>
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden
              focusable="false"
            />
            Envoi en cours…
          </>
        ) : (
          "Envoyer ma demande"
        )}
      </Button>
    </form>
  );
}
