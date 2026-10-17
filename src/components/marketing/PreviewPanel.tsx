import type { ReactNode } from "react";

/**
 * A framed product screenshot with fake browser chrome and a corner badge.
 * Gives a flat image the sense of being a real running screen without
 * pretending to be an interactive demo.
 */
export function PreviewPanel({
  label,
  badge = "Preview",
  children,
}: {
  /** The address-bar caption, e.g. "allcess.com / scan report". */
  label: string;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-md">
      <div className="flex items-center gap-3 border-b border-line bg-canvas px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
        </span>
        <span className="truncate text-xs text-ink/60">{label}</span>
        <span className="ml-auto shrink-0 rounded-sm bg-clay px-2 py-0.5 text-xs font-medium text-ink/70">
          {badge}
        </span>
      </div>
      {children}
    </div>
  );
}
