import type { ReactNode } from "react";

/**
 * The one page-title treatment used across the app, so every screen opens
 * the same way: the skewed orange mark and a short label, then the title. Matches the section labels on the marketing site, which is what
 * makes the two halves of the product feel like one thing.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-2 text-sm font-medium text-rust-deep">
            <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 truncate text-3xl font-semibold">{title}</h1>
        {description && <div className="mt-1.5 text-sm text-ink/70">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
