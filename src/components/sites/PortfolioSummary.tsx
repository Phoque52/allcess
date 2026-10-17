import { AlertTriangle, CheckCircle2, XCircle, CircleDashed } from "lucide-react";
import { SeverityBar } from "@/components/scans/SeverityBar";

function Stat({
  label,
  value,
  dot,
}: {
  label: string;
  value: number;
  /** Severity colour for the small key dot; omitted for the total. */
  dot?: string;
}) {
  return (
    <div className="py-3 sm:px-6 sm:py-4 sm:first:pl-0">
      <p className="flex items-center gap-2 text-sm text-ink/60">
        {dot && <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />}
        {label}
      </p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">{value.toLocaleString()}</p>
    </div>
  );
}

/**
 * The portfolio roll-up.
 *
 * Every figure in the stat row counts the same thing: distinct problems to
 * fix. An earlier version mixed units in one row (issue totals sitting beside
 * element totals with nothing saying which was which), which made the card
 * unreadable even though each number was individually correct. Elements are a
 * different unit, so they get their own sentence rather than a column.
 */
export function PortfolioSummary({
  totalSites,
  critical,
  serious,
  moderate,
  minor,
  issues,
  elements,
  neverScanned,
  failedCount,
  sitesNeedingAttention,
}: {
  totalSites: number;
  /** All four severity figures count issues (distinct rules), never elements. */
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  /** Distinct problems to fix across the portfolio. */
  issues: number;
  /** Individual failing elements those problems account for. */
  elements: number;
  neverScanned: number;
  failedCount: number;
  sitesNeedingAttention: number;
}) {
  const headline =
    critical > 0
      ? {
          icon: <AlertTriangle size={18} className="text-sev-critical" />,
          text: `${sitesNeedingAttention} site${sitesNeedingAttention === 1 ? "" : "s"} with critical problems`,
          hint: "Critical findings can block someone from using a page at all. Start with these.",
        }
      : serious > 0
        ? {
            icon: <AlertTriangle size={18} className="text-sev-serious" />,
            text: "Serious problems to review",
            hint: "No critical findings. Serious ones make parts of the site hard to use.",
          }
        : failedCount > 0
          ? {
              icon: <XCircle size={18} className="text-sev-critical" />,
              text: `${failedCount} site${failedCount === 1 ? "" : "s"} failed to scan`,
              hint: "We couldn't load these. Check the URL is public and reachable.",
            }
          : neverScanned > 0
            ? {
                icon: <CircleDashed size={18} className="text-ink/40" />,
                text: `${neverScanned} site${neverScanned === 1 ? "" : "s"} not scanned yet`,
                hint: "Run a first scan to see where they stand.",
              }
            : {
                icon: <CheckCircle2 size={18} className="text-ok" />,
                text: "No critical or serious issues outstanding",
                hint: "Automated scans only catch part of the picture, but nothing urgent is flagged.",
              };

  return (
    <div className="rounded-lg border border-line bg-surface shadow-sm">
      <div className="flex items-start gap-3 border-b border-line px-6 py-5">
        <span className="mt-0.5 shrink-0">{headline.icon}</span>
        <div>
          <p className="font-semibold">{headline.text}</p>
          <p className="mt-1 text-sm text-ink/60">{headline.hint}</p>
        </div>
      </div>

      <div className="px-6 py-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium text-ink">Issues to fix, by severity</h2>
          <span className="text-sm text-ink/60">
            {totalSites} site{totalSites === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-3">
          <SeverityBar critical={critical} serious={serious} moderate={moderate} minor={minor} />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-6 sm:mt-2 sm:grid-cols-5 sm:gap-x-0 sm:divide-x sm:divide-line">
          <Stat label="Total" value={issues} />
          <Stat label="Critical" value={critical} dot="bg-bar-critical" />
          <Stat label="Serious" value={serious} dot="bg-bar-serious" />
          <Stat label="Moderate" value={moderate} dot="bg-bar-moderate" />
          <Stat label="Minor" value={minor} dot="bg-bar-minor" />
        </div>

        <p className="mt-2 border-t border-line pt-4 text-sm text-ink/60">
          Between them, these issues affect{" "}
          <span className="font-medium text-ink">{elements.toLocaleString()}</span> element
          {elements === 1 ? "" : "s"}. One issue is usually one fix, however many elements it
          touches.
        </p>
      </div>
    </div>
  );
}
