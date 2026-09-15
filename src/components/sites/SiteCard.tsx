import Link from "next/link";
import { ChevronRight, AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Site, Scan } from "@prisma/client";
import { Favicon } from "@/components/Favicon";
import { LocalTime } from "@/components/LocalTime";
import { SeverityBar } from "@/components/scans/SeverityBar";
import { relativeTime, isStale } from "@/lib/relative-time";
import { attentionLabel } from "@/lib/severity";
import { EMPTY_SEVERITY_COUNTS, type SeverityCounts } from "@/lib/severity-counts";

function StatusLine({ scan }: { scan: Scan }) {
  if (scan.status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-sev-critical">
        <XCircle size={14} />
        Last scan failed
      </span>
    );
  }

  if (scan.status !== "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-rust-deep">
        <Clock size={14} className="animate-pulse" />
        Scan {scan.status.toLowerCase()}
      </span>
    );
  }

  const counts = {
    critical: scan.criticalCount ?? 0,
    serious: scan.seriousCount ?? 0,
    moderate: scan.moderateCount ?? 0,
    minor: scan.minorCount ?? 0,
  };
  const { text, tone } = attentionLabel(counts);
  // Distinct problems to fix, not failing elements: one bad template can be
  // a single issue across hundreds of elements, and leading with the bigger
  // number just makes the site look scarier than it is.
  const issues = scan.issueCount ?? 0;

  const toneClass =
    tone === "critical"
      ? "text-sev-critical"
      : tone === "serious"
        ? "text-sev-serious"
        : tone === "moderate"
          ? "text-sev-moderate"
          : "text-moss";

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${toneClass}`}>
      {tone === "clear" ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
      {text}
      {issues > 0 && (
        <span className="font-normal text-ink/60">
          ({issues.toLocaleString()} issue{issues === 1 ? "" : "s"})
        </span>
      )}
    </span>
  );
}

export function SiteCard({
  site,
  lastScan,
  issueCounts = EMPTY_SEVERITY_COUNTS,
}: {
  site: Site;
  lastScan: Scan | null;
  /** Distinct rules per severity. The bar is weighted by these, not by
      element totals, so it agrees with the "N issues" label beside it. */
  issueCounts?: SeverityCounts;
}) {
  const completed = lastScan?.status === "COMPLETED" ? lastScan : null;
  const stale = completed?.completedAt ? isStale(completed.completedAt) : false;

  return (
    <Link
      href={`/sites/${site.id}`}
      className="group block rounded-lg border border-line bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rust-deep hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <Favicon url={site.url} src={site.faviconUrl} size={28} />
          <div className="min-w-0">
            <h3 className="truncate font-medium">{site.name}</h3>
            <p className="truncate text-sm text-ink/60">{site.url}</p>
          </div>
        </div>
        <ChevronRight
          aria-hidden="true"
          size={18}
          className="mt-1 shrink-0 text-ink/30 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-rust-deep"
        />
      </div>

      <div className="mt-3">
        {!lastScan ? (
          <span className="text-sm text-ink/60">No scans yet</span>
        ) : (
          <>
            <StatusLine scan={lastScan} />
            {completed && (
              <>
                <div className="mt-2">
                  <SeverityBar
                    critical={issueCounts.critical}
                    serious={issueCounts.serious}
                    moderate={issueCounts.moderate}
                    minor={issueCounts.minor}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/60">
                  {completed.completedAt && (
                    <LocalTime
                      date={completed.completedAt}
                      className={stale ? "text-sev-moderate" : undefined}
                    >
                      Scanned {relativeTime(completed.completedAt)}
                      {stale ? " (may be out of date)" : ""}
                    </LocalTime>
                  )}
                  {(completed.violationCount ?? 0) > 0 && (
                    <span>
                      {(completed.violationCount ?? 0).toLocaleString()} element
                      {completed.violationCount === 1 ? "" : "s"} affected
                    </span>
                  )}
                  {completed.pagesScanned != null && (
                    <span>
                      {completed.pagesScanned} page{completed.pagesScanned === 1 ? "" : "s"}
                      {completed.truncated ? "+" : ""}
                    </span>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Link>
  );
}
