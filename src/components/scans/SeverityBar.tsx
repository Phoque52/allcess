import { SEVERITY_COLORS } from "@/lib/severity";

/**
 * One proportional bar instead of four separate count pills.
 *
 * The pills told you the numbers but not the shape of the problem: you had
 * to read and compare four values per site to work out whether a site is
 * mostly-minor or genuinely on fire. A stacked bar answers that at a
 * glance, and the counts stay available as text beside it and to screen
 * readers via the label.
 */
export function SeverityBar({
  critical,
  serious,
  moderate,
  minor,
  className = "",
}: {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  className?: string;
}) {
  const segments = [
    { key: "critical", value: critical, color: SEVERITY_COLORS.critical },
    { key: "serious", value: serious, color: SEVERITY_COLORS.serious },
    { key: "moderate", value: moderate, color: SEVERITY_COLORS.moderate },
    { key: "minor", value: minor, color: SEVERITY_COLORS.minor },
  ].filter((s) => s.value > 0);

  const total = segments.reduce((sum, s) => sum + s.value, 0);

  if (total === 0) {
    return (
      <div className={`h-2 w-full rounded-full bg-ok/25 ${className}`} role="img" aria-label="No issues detected" />
    );
  }

  const label = segments.map((s) => `${s.value} ${s.key}`).join(", ");

  return (
    <div
      className={`flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-clay ${className}`}
      role="img"
      aria-label={label}
    >
      {segments.map((s) => (
        <span
          key={s.key}
          // Every present severity keeps a visible sliver even at tiny
          // proportions: "3 critical out of 4000" still needs to be seen.
          style={{ width: `${Math.max((s.value / total) * 100, 2)}%`, backgroundColor: s.color }}
        />
      ))}
    </div>
  );
}
