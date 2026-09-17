import type { ReactNode } from "react";

/** Base white surface with soft shadow, per UI design guidelines. */
export function Card({
  children,
  className = "",
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={`rounded-3xl bg-card p-6 shadow-sm ring-1 ring-fur-shade ${className}`}>
      {children}
    </div>
  );
}
