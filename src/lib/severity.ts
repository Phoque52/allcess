/**
 * One definition of the severity colours, so the badges, the stacked bars,
 * the trend chart and the PDF all agree. They were drifting apart when each
 * component carried its own hex values.
 *
 * These stay in the conventional red/orange/yellow/grey register rather than
 * being pulled into the brand palette: severity is a signal people read by
 * habit, and restyling it to match the logo would cost more in comprehension
 * than it gains in tidiness.
 *
 * They are variable references rather than hex so a bar drawn with an inline
 * style still follows the active theme. The PDF report keeps its own literal
 * values, because a printed page is always the light one.
 */
export const SEVERITY_COLORS = {
  critical: "rgb(var(--bar-critical))",
  serious: "rgb(var(--bar-serious))",
  moderate: "rgb(var(--bar-moderate))",
  minor: "rgb(var(--bar-minor))",
} as const;

export type SeverityKey = keyof typeof SEVERITY_COLORS;

/** Tailwind classes for the small count pills. */
export const SEVERITY_PILL: Record<SeverityKey, string> = {
  critical: "bg-sev-critical-soft text-sev-critical",
  serious: "bg-sev-serious-soft text-sev-serious",
  moderate: "bg-sev-moderate-soft text-sev-moderate",
  minor: "bg-sev-minor-soft text-sev-minor",
};

/** Human phrasing for how urgently a site needs attention. */
export function attentionLabel(counts: {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}): { text: string; tone: "critical" | "serious" | "moderate" | "clear" } {
  if (counts.critical > 0) return { text: "Needs attention", tone: "critical" };
  if (counts.serious > 0) return { text: "Serious issues", tone: "serious" };
  if (counts.moderate > 0 || counts.minor > 0) return { text: "Minor issues", tone: "moderate" };
  return { text: "No issues detected", tone: "clear" };
}
