import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly className?: string;
}

const INPUT_CLASS =
  "h-11 w-full rounded-2xl border border-solid border-fur-shade bg-card px-4 text-sm text-bark placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand";

/** Labeled text/number/date input used across the booking funnel. */
export function TextField({ label, id, hint, className = "", ...rest }: TextFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold text-bark">
        {label}
      </label>
      <input id={id} className={INPUT_CLASS} {...rest} />
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly className?: string;
}

const TEXTAREA_CLASS =
  "w-full rounded-2xl border border-solid border-fur-shade bg-card p-4 text-sm leading-6 text-bark placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand resize-y";

/** Labeled multiline input (notes libres du formulaire de réservation). */
export function TextAreaField({ label, id, hint, className = "", ...rest }: TextAreaFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold text-bark">
        {label}
      </label>
      <textarea id={id} rows={3} className={TEXTAREA_CLASS} {...rest} />
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly className?: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}

/** Labeled native select (choix d'un client existant dans /admin/dogs/new). */
export function SelectField({ label, id, hint, className = "", options, ...rest }: SelectFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold text-bark">
        {label}
      </label>
      <select id={id} className={`${INPUT_CLASS} appearance-none`} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className="text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}
