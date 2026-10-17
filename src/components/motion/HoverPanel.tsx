import type { ReactNode } from "react";

/**
 * A static panel. It used to tilt toward the pointer and lift on hover; on a
 * product that people come to for a sober audit, that read as a toy, and
 * hover motion on content that isn't clickable suggests it is. Kept as a
 * component so call sites don't change, and so `glow` (the featured panel)
 * still has one place to be styled.
 */
export function HoverPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  /** Accepted for compatibility; featured panels are marked by their border now. */
  glow?: boolean;
}) {
  return <div className={`relative ${className ?? ""}`}>{children}</div>;
}
