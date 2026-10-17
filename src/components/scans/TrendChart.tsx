import type { Scan } from "@prisma/client";
import { LocalDateText } from "@/components/LocalTime";

const MAX_SCANS_SHOWN = 12;
const CHART_HEIGHT = 140;
const BAR_WIDTH = 36;
const BAR_GAP = 24;

const SEVERITY_LAYERS: { key: keyof Pick<Scan, "criticalCount" | "seriousCount" | "moderateCount" | "minorCount">; color: string }[] = [
  { key: "criticalCount", color: "rgb(var(--bar-critical))" },
  { key: "seriousCount", color: "rgb(var(--bar-serious))" },
  { key: "moderateCount", color: "rgb(var(--bar-moderate))" },
  { key: "minorCount", color: "rgb(var(--bar-minor))" },
];

/**
 * A plain server-rendered SVG (no client JS, no charting library) showing
 * how total violations have moved across a site's completed scans, stacked
 * by severity. Oldest on the left, most recent on the right.
 */
export function TrendChart({ scans }: { scans: Scan[] }) {
  const completed = scans
    .filter((s) => s.status === "COMPLETED")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .slice(-MAX_SCANS_SHOWN);

  if (completed.length < 2) return null;

  const totals = completed.map((s) => s.violationCount ?? 0);
  const maxTotal = Math.max(...totals, 1);
  const width = completed.length * (BAR_WIDTH + BAR_GAP) + BAR_GAP;
  const height = CHART_HEIGHT + 44;

  return (
    // Same reason as the palette table on /about: once the bars outgrow the
    // viewport this becomes a scroll container, and it needs to be reachable
    // by keyboard rather than mouse-only.
    <div
      role="region"
      aria-label="Trend across scans"
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-line bg-surface px-6 py-5 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-ink">Trend across scans</h3>
        <div className="flex items-center gap-4 text-xs text-ink/70">
          {SEVERITY_LAYERS.map((layer) => (
            <span key={layer.key} className="inline-flex items-center gap-1.5 capitalize">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: layer.color }}
              />
              {layer.key.replace("Count", "")}
            </span>
          ))}
        </div>
      </div>
      <svg width={width} height={height} role="img" aria-label="Violation count trend across recent scans">
        <line x1={0} x2={width} y1={CHART_HEIGHT + 0.5} y2={CHART_HEIGHT + 0.5} style={{ stroke: "rgb(var(--line))" }} />
        {completed.map((scan, i) => {
          const x = BAR_GAP + i * (BAR_WIDTH + BAR_GAP);
          let yCursor = CHART_HEIGHT;
          const segments = SEVERITY_LAYERS.map((layer) => {
            const value = scan[layer.key] ?? 0;
            const segHeight = maxTotal > 0 ? (value / maxTotal) * CHART_HEIGHT : 0;
            yCursor -= segHeight;
            return { ...layer, y: yCursor, height: segHeight, value };
          });

          return (
            <g key={scan.id}>
              {segments.map((seg) =>
                seg.height > 0 ? (
                  <rect
                    key={seg.key}
                    x={x}
                    y={seg.y}
                    width={BAR_WIDTH}
                    // A 1px gap between stacked segments keeps adjacent
                    // severities distinct without outlines.
                    height={Math.max(seg.height - 1, 1)}
                    style={{ fill: seg.color }}
                    rx={1.5}
                  />
                ) : null
              )}
              {(scan.violationCount ?? 0) === 0 && (
                <rect
                  x={x}
                  y={CHART_HEIGHT - 4}
                  width={BAR_WIDTH}
                  height={4}
                  style={{ fill: "rgb(var(--ok))" }}
                  rx={2}
                />
              )}
              <text
                x={x + BAR_WIDTH / 2}
                y={CHART_HEIGHT + 18}
                textAnchor="middle"
                fontSize="11"
                style={{ fill: "rgb(var(--moss))" }}
              >
                <LocalDateText date={scan.createdAt} format="day" />
              </text>
              <text
                x={x + BAR_WIDTH / 2}
                y={CHART_HEIGHT + 34}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                style={{ fill: "rgb(var(--ink))" }}
              >
                {scan.violationCount ?? 0}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
