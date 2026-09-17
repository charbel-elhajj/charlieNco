import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { YES_NO_LABELS } from "@/data/eligibility";
import type { EligibilityAnswers, EligibilityQuestion, YesNo } from "@/types";

/** Radio options derived from the shared label map (no raw literals here). */
const YES_NO_OPTIONS: readonly ChoiceOption[] = (
  Object.entries(YES_NO_LABELS) as [YesNo, string][]
).map(([value, label]) => ({ value, label }));

export interface QuestionStepProps {
  readonly questions: readonly EligibilityQuestion[];
  readonly answers: EligibilityAnswers;
  readonly onAnswer: (id: EligibilityQuestion["id"], answer: YesNo) => void;
}

/** Funnel steps 2 & 3: yes/no admission questions, one group each. */
export function QuestionStep({ questions, answers, onAnswer }: QuestionStepProps) {
  return (
    <div className="flex flex-col gap-6">
      {questions.map((question) => (
        <div key={question.id} className="flex flex-col gap-2">
          <ChoiceGroup
            type="radio"
            name={question.id}
            legend={question.label}
            options={YES_NO_OPTIONS}
            value={answers[question.id] ?? ""}
            onSelect={(next) => onAnswer(question.id, next as YesNo)}
          />
          {question.help ? <p className="text-xs leading-5 text-muted">{question.help}</p> : null}
        </div>
      ))}
    </div>
  );
}
