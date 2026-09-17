import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { TextField } from "@/components/ui/Field";
import type { DogProfileForm, DogSizeClass } from "@/types";

/** Size options as display labels; the stored value stays a literal union. */
const SIZE_OPTIONS: readonly { value: DogSizeClass; label: string; description: string }[] = [
  { value: "small", label: "Petit", description: "Comme Charlie, léger et vif." },
  { value: "medium", label: "Moyen", description: "Le cœur de la meute familiale." },
  { value: "large", label: "Grand", description: "Grands gabarits, toujours les bienvenus." },
] as const;

export interface ProfileStepProps {
  readonly value: DogProfileForm;
  readonly onChange: (field: keyof DogProfileForm, value: string) => void;
}

/** Funnel step 1: dog profile form. Presentation only, state lives in the wizard. */
export function ProfileStep({ value, onChange }: ProfileStepProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField
        id="dog-name"
        label="Nom du chien"
        value={value.dogName}
        onChange={(event) => onChange("dogName", event.target.value)}
        autoComplete="off"
        required
      />
      <TextField
        id="dog-breed"
        label="Race ou type"
        placeholder="Ex. berger australien, croisé labrador…"
        value={value.breed}
        onChange={(event) => onChange("breed", event.target.value)}
        autoComplete="off"
        required
      />
      <ChoiceGroup
        legend="Taille"
        name="dog-size"
        type="radio"
        value={value.sizeClass}
        onSelect={(next) => onChange("sizeClass", next)}
        options={SIZE_OPTIONS}
      />
      <div className="flex flex-col gap-5">
        <TextField
          id="dog-weight"
          label="Poids (kg)"
          type="number"
          inputMode="decimal"
          min={0.5}
          step={0.5}
          value={value.weightKg}
          onChange={(event) => onChange("weightKg", event.target.value)}
          required
        />
        <TextField
          id="dog-age"
          label="Âge (années)"
          type="number"
          inputMode="decimal"
          min={0.5}
          step={0.5}
          value={value.ageYears}
          onChange={(event) => onChange("ageYears", event.target.value)}
          required
        />
      </div>
    </div>
  );
}
