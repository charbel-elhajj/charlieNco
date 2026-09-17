import { Check } from "lucide-react";

export interface WizardStep {
  readonly id: string;
  readonly label: string;
  /** Heading shown while this step is active. */
  readonly title: string;
}

/** Ordered funnel definition shared by the tracker, wizard and copy. */
export const WIZARD_STEPS: readonly WizardStep[] = [
  { id: "profil", label: "Profil", title: "D'abord, le profil de votre loulou" },
  { id: "temperament", label: "Tempérament", title: "Vivre en meute familiale" },
  { id: "sante", label: "Santé", title: "La visite chez le vétérinaire" },
  { id: "verdict", label: "Verdict", title: "Le verdict de Charlie" },
] as const;

/** Numbered progress bar for the 4 funnel steps. */
export function StepTracker({ current }: { readonly current: number }) {
  return (
    <ol aria-label="Progression du quiz d'admission" className="flex flex-wrap gap-2">
      {WIZARD_STEPS.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li
            key={step.id}
            aria-current={state === "current" ? "step" : undefined}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide ${
              state === "current"
                ? "bg-brand text-cream"
                : state === "done"
                  ? "bg-brand-soft text-brand"
                  : "bg-card text-muted ring-1 ring-fur-shade"
            }`}
          >
            {state === "done" ? (
              <Check className="size-3.5" aria-hidden focusable="false" />
            ) : (
              <span aria-hidden>{index + 1}</span>
            )}
            {step.label}
          </li>
        );
      })}
    </ol>
  );
}
