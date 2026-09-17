import { Check } from "lucide-react";

export interface ChoiceOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
}

interface ChoiceGroupBase {
  /** Fieldset legend, announced as the group name. */
  readonly legend: string;
  /** Native input name, so the group behaves as one field for assistive tech. */
  readonly name: string;
  readonly options: readonly ChoiceOption[];
  readonly className?: string;
}

type RadioChoiceProps = ChoiceGroupBase & {
  readonly type: "radio";
  readonly value: string;
  readonly onSelect: (value: string) => void;
};

type CheckboxChoiceProps = ChoiceGroupBase & {
  readonly type: "checkbox";
  readonly values: readonly string[];
  readonly onToggle: (value: string) => void;
};

export type ChoiceGroupProps = RadioChoiceProps | CheckboxChoiceProps;

const CARD_BASE =
  "flex cursor-pointer items-start gap-3 rounded-2xl border border-solid p-4 transition-colors";
const CARD_ON = "border-brand bg-brand-soft";
const CARD_OFF = "border-fur-shade bg-card hover:border-brand/50";

/**
 * Accessible radio/checkbox cards: visually hidden native inputs keep keyboard
 * and screen-reader semantics; the card is purely presentational.
 */
export function ChoiceGroup(props: ChoiceGroupProps) {
  const { legend, name, options, className = "" } = props;

  return (
    <fieldset className={className}>
      <legend className="text-sm font-semibold text-bark">{legend}</legend>
      <ul className="mt-2 flex list-none flex-col gap-2 p-0">
        {options.map((option) => {
          const checked =
            props.type === "radio"
              ? props.value === option.value
              : props.values.includes(option.value);

          const handleChange = () => {
            if (props.type === "radio") {
              props.onSelect(option.value);
            } else {
              props.onToggle(option.value);
            }
          };

          return (
            <li key={option.value}>
              <label className={`${CARD_BASE} ${checked ? CARD_ON : CARD_OFF}`}>
                <input
                  type={props.type}
                  name={name}
                  value={option.value}
                  checked={checked}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-solid ${
                    checked ? "border-brand bg-brand text-cream" : "border-fur-shade bg-card"
                  }`}
                >
                  <Check className="size-3" />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-bark">{option.label}</span>
                  {option.description ? (
                    <span className="text-xs leading-5 text-muted">{option.description}</span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
