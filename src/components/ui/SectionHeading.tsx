export interface SectionHeadingProps {
  /** Small uppercase eyebrow line, e.g. « Formules & prestations ». */
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  /** Id applied to the h2 so the section can reference it via aria-labelledby. */
  readonly titleId: string;
}

/** Shared heading block for every landing section (eyebrow + h2 + intro). */
export function SectionHeading({ eyebrow, title, description, titleId }: SectionHeadingProps) {
  return (
    <header className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">{eyebrow}</p>
      <h2 id={titleId} className="mt-2 text-2xl font-bold tracking-tight text-brand sm:text-3xl">
        {title}
      </h2>
      {description ? <p className="mt-3 text-base leading-7 text-muted">{description}</p> : null}
    </header>
  );
}
