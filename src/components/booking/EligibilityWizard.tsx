"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Mail } from "lucide-react";
import { BookingRequestForm } from "@/components/booking/BookingRequestForm";
import { ProfileStep } from "@/components/booking/ProfileStep";
import { QuestionStep } from "@/components/booking/QuestionStep";
import { StepTracker, WIZARD_STEPS } from "@/components/booking/StepTracker";
import { Button } from "@/components/ui/Button";
import { HEALTH_QUESTIONS, TEMPERAMENT_QUESTIONS } from "@/data/eligibility";
import { BUSINESS } from "@/data/site";
import type { DogProfileForm, EligibilityAnswers, EligibilityQuestionId, YesNo } from "@/types";

const EMPTY_PROFILE: DogProfileForm = {
  dogName: "",
  breed: "",
  sizeClass: "",
  weightKg: "",
  ageYears: "",
};

const ALL_QUESTIONS = [...TEMPERAMENT_QUESTIONS, ...HEALTH_QUESTIONS];

function isPositiveNumber(value: string): boolean {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) && parsed > 0;
}

function isProfileComplete(profile: DogProfileForm): boolean {
  return (
    profile.dogName.trim().length > 0 &&
    profile.breed.trim().length > 0 &&
    profile.sizeClass !== "" &&
    isPositiveNumber(profile.weightKg) &&
    isPositiveNumber(profile.ageYears)
  );
}

/**
 * Interactive admission funnel: profile → temperament → health → verdict.
 * Any « non » disqualifies and routes the owner to a direct email contact;
 * a full « oui » unlocks the mocked booking request form.
 */
export function EligibilityWizard() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<DogProfileForm>(EMPTY_PROFILE);
  const [answers, setAnswers] = useState<EligibilityAnswers>({});

  const isLastStep = step === WIZARD_STEPS.length - 1;
  const activeQuestions =
    step === 1 ? TEMPERAMENT_QUESTIONS : step === 2 ? HEALTH_QUESTIONS : null;

  const quizStepIsValid =
    activeQuestions !== null &&
    activeQuestions.every((question) => answers[question.id] !== undefined);
  const stepIsValid = step === 0 ? isProfileComplete(profile) : quizStepIsValid;
  const disqualifiers = ALL_QUESTIONS.filter((question) => answers[question.id] === "no");
  const isEligible = disqualifiers.length === 0;

  const handleProfileChange = (field: keyof DogProfileForm, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleAnswer = (id: EligibilityQuestionId, answer: YesNo) => {
    setAnswers((prev) => ({ ...prev, [id]: answer }));
  };

  const goToStep = (next: number) => setStep(Math.min(Math.max(next, 0), WIZARD_STEPS.length - 1));

  return (
    <div className="flex flex-col gap-8">
      <StepTracker current={step} />

      <h2 className="text-xl font-bold tracking-tight text-brand sm:text-2xl">
        {WIZARD_STEPS[step].title}
      </h2>

      {step === 0 ? <ProfileStep value={profile} onChange={handleProfileChange} /> : null}

      {!isLastStep && activeQuestions ? (
        <QuestionStep questions={activeQuestions} answers={answers} onAnswer={handleAnswer} />
      ) : null}

      {isLastStep ? (
        isEligible ? (
          <div className="flex flex-col gap-6">
            <p className="text-sm leading-7 text-muted">
              Charlie donne la patte : <strong className="text-bark">{profile.dogName.trim()}</strong>{" "}
              a le profil pour rejoindre la maison. {BUSINESS.founder} pourra confirmer manuellement après
              réception de la demande. Décrivez votre séjour idéal ci-dessous, le prix s&apos;affiche en
              direct.
            </p>
            <BookingRequestForm dogName={profile.dogName.trim()} />
          </div>
        ) : (
          <div className="rounded-3xl bg-card p-6 ring-1 ring-fur-shade">
            <p className="text-sm leading-7 text-bark">
              Charlie reste au pied : d&apos;après vos réponses, une cohabitation sereine à la maison
              n&apos;est pas garantie aujourd&apos;hui. Pas de panique, on en parle volontiers de vive
              voix.
            </p>
            <ul className="mt-4 flex list-none flex-col gap-2 p-0 text-sm leading-6 text-muted">
              {disqualifiers.map((question) => (
                <li key={question.id}>• {question.label}</li>
              ))}
            </ul>
            <Button
              variant="secondary"
              className="mt-5"
              href={`mailto:${BUSINESS.email}?subject=${encodeURIComponent("Admission à Lachy — en discuter")}`}
            >
              <Mail className="size-4" aria-hidden focusable="false" />
              Écrire à {BUSINESS.founder}
            </Button>
          </div>
        )
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="secondary"
          onClick={() => goToStep(step - 1)}
          disabled={step === 0}
          aria-label="Revenir à l'étape précédente"
        >
          <ChevronLeft className="size-4" aria-hidden focusable="false" />
          Retour
        </Button>

        {isLastStep ? (
          <Button
            onClick={() => {
              setProfile(EMPTY_PROFILE);
              setAnswers({});
              goToStep(0);
            }}
          >
            Recommencer le quiz
          </Button>
        ) : (
          <Button onClick={() => goToStep(step + 1)} disabled={!stepIsValid}>
            {step === 2 ? "Voir le verdict" : "Continuer"}
            <ChevronRight className="size-4" aria-hidden focusable="false" />
          </Button>
        )}
      </div>
    </div>
  );
}
