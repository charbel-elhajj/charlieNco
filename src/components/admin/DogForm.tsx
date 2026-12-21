"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import {
  createDog,
  updateDog,
  type CreateDogPayload,
  type UpdateDogPayload,
} from "@/actions/dogs";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import type { DogFormValues, OwnerFormValues } from "@/types";

/** Option du select « client existant ». */
export interface ClientOption {
  readonly value: string;
  readonly label: string;
}

const NEUTER_OPTIONS: readonly ChoiceOption[] = [
  { value: "yes", label: "Oui, stérilisé(e)" },
  { value: "no", label: "Non" },
];

const CLIENT_MODE_OPTIONS: readonly ChoiceOption[] = [
  {
    value: "existing",
    label: "Client existant",
    description: "Déjà enregistré dans les fiches clients de la maison.",
  },
  {
    value: "new",
    label: "Nouveau client",
    description: "Créer la fiche de la famille en même temps que le chien.",
  },
];

const EMPTY_DOG: DogFormValues = {
  dogName: "",
  breed: "",
  weightKg: "",
  isNeutered: "yes",
  sociabilityNotes: "",
  medicalNotes: "",
  kennelCoughIso: "",
  rabiesIso: "",
  birthIso: "",
};

const EMPTY_OWNER: OwnerFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  emergencyName: "",
  emergencyPhone: "",
};

export type DogFormProps = {
  /** Options « client existant » (ignorées en mode edit). */
  readonly clients: readonly ClientOption[];
} & (
  | { readonly mode: "create" }
  | {
      readonly mode: "edit";
      readonly dogId: string;
      readonly initialDog: DogFormValues;
      readonly initialOwner: OwnerFormValues;
    }
);

/**
 * Fiche complète d'un pensionnaire : champs strictement identiques au
 * formulaire public /eligibilite (mêmes sémantiques, mêmes validations
 * serveur), donc les chiens créés ici sont compatibles avec les réservations
 * et le calendrier de capacité.
 */
export function DogForm(props: DogFormProps) {
  const router = useRouter();
  const [dogState, setDogState] = useState<DogFormValues>(
    props.mode === "edit" ? props.initialDog : EMPTY_DOG,
  );
  const [ownerState, setOwnerState] = useState<OwnerFormValues>(
    props.mode === "edit" ? props.initialOwner : EMPTY_OWNER,
  );
  const canPickExisting = props.mode === "create" && props.clients.length > 0;
  const [clientMode, setClientMode] = useState<"existing" | "new">(
    props.mode === "create" && props.clients.length > 0 ? "existing" : "new",
  );
  const [existingClientId, setExistingClientId] = useState(
    props.mode === "create" ? (props.clients[0]?.value ?? "") : "",
  );
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const dog = (patch: Partial<DogFormValues>) =>
    setDogState((previous) => ({ ...previous, ...patch }));
  const owner = (patch: Partial<OwnerFormValues>) =>
    setOwnerState((previous) => ({ ...previous, ...patch }));

  function coreFields() {
    return {
      dogName: dogState.dogName,
      breed: dogState.breed,
      weightKg: dogState.weightKg,
      isNeutered: dogState.isNeutered === "yes",
      sociabilityNotes: dogState.sociabilityNotes,
      medicalNotes: dogState.medicalNotes,
      kennelCoughIso: dogState.kennelCoughIso,
      rabiesIso: dogState.rabiesIso,
      birthIso: dogState.birthIso,
    };
  }

  function ownerFields() {
    return {
      ownerFirstName: ownerState.firstName,
      ownerLastName: ownerState.lastName,
      ownerEmail: ownerState.email,
      ownerPhone: ownerState.phone,
      ownerAddress: ownerState.address,
      emergencyContactName: ownerState.emergencyName,
      emergencyContactPhone: ownerState.emergencyPhone,
    };
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    setFeedback(null);
    startTransition(async () => {
      if (props.mode === "edit") {
        const payload: UpdateDogPayload = { ...coreFields(), ...ownerFields() };
        const result = await updateDog(props.dogId, payload);
        setFeedback(result.message);
        if (result.ok) router.refresh();
        return;
      }
      const core = coreFields();
      const payload: CreateDogPayload =
        clientMode === "existing" && existingClientId
          ? { clientMode: "existing", clientId: existingClientId, ...core }
          : { clientMode: "new", ...ownerFields(), ...core };
      const result = await createDog(payload);
      if (result.ok && result.dogId) {
        router.push(`/admin/dogs/${result.dogId}`);
      } else if (!result.ok) {
        setFeedback(result.message);
      }
    });
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      {props.mode === "create" ? (
        <>
          {canPickExisting ? (
            <ChoiceGroup
              type="radio"
              name="client-mode"
              legend="Propriétaire du chien"
              value={clientMode}
              onSelect={(value) => setClientMode(value as "existing" | "new")}
              options={CLIENT_MODE_OPTIONS}
            />
          ) : null}
          {canPickExisting && clientMode === "existing" ? (
            <SelectField
              id="client-select"
              label="Client existant"
              hint="La fiche du chien sera rattachée à cette famille."
              value={existingClientId}
              onChange={(event) => setExistingClientId(event.target.value)}
              options={props.clients}
              required
            />
          ) : (
            <OwnerFields owner={ownerState} onChange={owner} />
          )}
        </>
      ) : (
        <OwnerFields owner={ownerState} onChange={owner} />
      )}

      <fieldset className="flex flex-col gap-4 border-0 p-0">
        <legend className="text-sm font-semibold text-bark">
          Le chien
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="dog-name"
            label="Nom du chien"
            value={dogState.dogName}
            onChange={(event) => dog({ dogName: event.target.value })}
            required
          />
          <TextField
            id="dog-breed"
            label="Race"
            value={dogState.breed}
            onChange={(event) => dog({ breed: event.target.value })}
            required
          />
          <TextField
            id="dog-weight"
            label="Poids (kg)"
            type="text"
            inputMode="decimal"
            value={dogState.weightKg}
            onChange={(event) => dog({ weightKg: event.target.value })}
            required
          />
          <TextField
            id="dog-birth"
            label="Date de naissance (facultatif)"
            type="date"
            value={dogState.birthIso}
            onChange={(event) => dog({ birthIso: event.target.value })}
          />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 border-0 p-0">
        <legend className="text-sm font-semibold text-bark">
          Vaccins et santé
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="dog-kennel-cough"
            label="Vaccin toux du chenil — valide jusqu'au"
            type="date"
            value={dogState.kennelCoughIso}
            onChange={(event) => dog({ kennelCoughIso: event.target.value })}
            required
          />
          <TextField
            id="dog-rabies"
            label="Vaccin rage — valide jusqu'au (facultatif)"
            type="date"
            value={dogState.rabiesIso}
            onChange={(event) => dog({ rabiesIso: event.target.value })}
          />
        </div>
      </fieldset>

      <ChoiceGroup
        type="radio"
        name="dog-neutered"
        legend="Stérilisation (choix unique)"
        value={dogState.isNeutered}
        onSelect={(value) => dog({ isNeutered: value as "yes" | "no" })}
        options={NEUTER_OPTIONS}
      />

      <TextAreaField
        id="dog-sociability"
        label="Habitudes de jeu et de vie (facultatif)"
        hint="Comment le chien vit-il en groupe, à la maison ?"
        value={dogState.sociabilityNotes}
        onChange={(event) => dog({ sociabilityNotes: event.target.value })}
      />
      <TextAreaField
        id="dog-medical"
        label="Santé, traitement en cours (facultatif)"
        value={dogState.medicalNotes}
        onChange={(event) => dog({ medicalNotes: event.target.value })}
      />

      {feedback ? (
        <p role="alert" className="text-sm font-medium text-terracotta">
          {feedback}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden focusable="false" />
            Enregistrement en cours…
          </>
        ) : props.mode === "edit" ? (
          "Enregistrer les modifications"
        ) : (
          "Créer la fiche"
        )}
      </Button>
    </form>
  );
}

/** Grille des coordonnées famille, réutilisée en création et en édition. */
function OwnerFields({
  owner,
  onChange,
}: {
  readonly owner: OwnerFormValues;
  readonly onChange: (patch: Partial<OwnerFormValues>) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-4 border-0 p-0">
      <legend className="text-sm font-semibold text-bark">
        Le propriétaire
      </legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="owner-first-name"
          label="Prénom"
          value={owner.firstName}
          autoComplete="given-name"
          onChange={(event) => onChange({ firstName: event.target.value })}
          required
        />
        <TextField
          id="owner-last-name"
          label="Nom"
          value={owner.lastName}
          autoComplete="family-name"
          onChange={(event) => onChange({ lastName: event.target.value })}
          required
        />
        <TextField
          id="owner-email"
          label="E-mail"
          type="email"
          value={owner.email}
          autoComplete="email"
          onChange={(event) => onChange({ email: event.target.value })}
          required
        />
        <TextField
          id="owner-phone"
          label="Téléphone"
          type="tel"
          value={owner.phone}
          autoComplete="tel"
          onChange={(event) => onChange({ phone: event.target.value })}
          required
        />
        <TextField
          id="owner-address"
          label="Adresse"
          value={owner.address}
          autoComplete="street-address"
          onChange={(event) => onChange({ address: event.target.value })}
          required
        />
        <TextField
          id="emergency-name"
          label="Contact d'urgence (nom)"
          hint="Une personne à prévenir en cas de pépin, en plus du propriétaire."
          value={owner.emergencyName}
          onChange={(event) => onChange({ emergencyName: event.target.value })}
          required
        />
        <TextField
          id="emergency-phone"
          label="Contact d'urgence (téléphone)"
          type="tel"
          value={owner.emergencyPhone}
          onChange={(event) => onChange({ emergencyPhone: event.target.value })}
          required
        />
      </div>
    </fieldset>
  );
}
