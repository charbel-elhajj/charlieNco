/**
 * Inline cartoon of Charlie (white Maltese bichon). Kept as a component so the
 * mascot inherits theme tokens instead of hardcoded hex/px values.
 */
export function CharlieMascotFace({ className = "" }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      focusable="false"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      {/* Ears */}
      <ellipse cx="28" cy="54" rx="13" ry="19" className="fill-fur-ear stroke-fur-shade" strokeWidth="1.5" />
      <ellipse cx="92" cy="54" rx="13" ry="19" className="fill-fur-ear stroke-fur-shade" strokeWidth="1.5" />

      {/* Fluffy coat: cluster of tufts instead of a single circle */}
      <g className="fill-fur stroke-fur-shade" strokeWidth="1.5">
        <circle cx="60" cy="42" r="23" />
        <circle cx="37" cy="62" r="19" />
        <circle cx="83" cy="62" r="19" />
        <circle cx="47" cy="82" r="18" />
        <circle cx="73" cy="82" r="18" />
        <circle cx="60" cy="88" r="16" />
      </g>

      {/* Eyes */}
      <circle cx="49" cy="58" r="4.5" className="fill-bark" />
      <circle cx="71" cy="58" r="4.5" className="fill-bark" />
      <circle cx="50.5" cy="56.4" r="1.6" className="fill-fur" />
      <circle cx="72.5" cy="56.4" r="1.6" className="fill-fur" />

      {/* Nose + smile */}
      <ellipse cx="60" cy="70" rx="6" ry="4.6" className="fill-bark" />
      <path d="M60 74q-6 8-12 3" stroke="var(--color-bark)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M60 74q6 8 12 3" stroke="var(--color-bark)" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Collar + tag */}
      <path d="M38 97q22 15 44 0" stroke="var(--color-brand)" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="102" r="5" className="fill-biscuit" />
    </svg>
  );
}
