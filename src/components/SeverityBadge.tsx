const COLORS = {
  red: "bg-sev-critical-soft text-sev-critical",
  orange: "bg-sev-serious-soft text-sev-serious",
  yellow: "bg-sev-moderate-soft text-sev-moderate",
  gray: "bg-sev-minor-soft text-sev-minor",
} as const;

export function SeverityBadge({
  label,
  count,
  color,
}: {
  label: string;
  count: number | null;
  color: keyof typeof COLORS;
}) {
  if (!count) return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[color]}`}>
      {label}: {count}
    </span>
  );
}
