import type { Scan, ScanPage, Site, Violation } from "@prisma/client";
import { groupByRule, formatTarget } from "@/lib/violations";
import { platformLabel } from "@/lib/platform-detection";
import { formatInTimeZone } from "@/lib/datetime";

type ScanForReport = Scan & {
  site: Site;
  pages: (ScanPage & { violations: Violation[] })[];
};

const MAX_TARGETS_PER_RULE = 5;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function severityBadge(label: string, count: number | null, className: string): string {
  if (!count) return "";
  return `<span class="badge ${className}">${label}: ${count}</span>`;
}

/**
 * Distinct failing rules per severity.
 *
 * The stored criticalCount/seriousCount columns count failing *elements*,
 * which answers a different question and gives a much bigger number. Showing
 * those beside a headline of "9 issues to fix" made the report look broken:
 * one unlabelled link repeated on 33 pages is 1 problem, not 33.
 */
function issueCountsBySeverity(violations: Violation[]) {
  const seen: Record<string, Set<string>> = {
    CRITICAL: new Set(),
    SERIOUS: new Set(),
    MODERATE: new Set(),
    MINOR: new Set(),
  };
  for (const violation of violations) seen[violation.impact]?.add(violation.ruleId);
  return {
    critical: seen.CRITICAL.size,
    serious: seen.SERIOUS.size,
    moderate: seen.MODERATE.size,
    minor: seen.MINOR.size,
  };
}

/**
 * Renders the full HTML for one scan's report. Puppeteer turns this into a
 * PDF (see the /report route) — kept as plain HTML/CSS with no external
 * assets or scripts, since it only ever needs to render once, headlessly,
 * from data we already trust (our own DB), not from the scanned site.
 *
 * Times are printed in `timeZone`, the zone of the browser that asked for
 * the report, since the server's own clock is UTC.
 */
export function renderScanReportHtml(scan: ScanForReport, timeZone: string): string {
  const scannedDate = scan.completedAt ? formatInTimeZone(scan.completedAt, timeZone) : "";
  const generatedDate = formatInTimeZone(new Date(), timeZone);
  const pagesWithIssues = scan.pages.filter((p) => (p.violationCount ?? 0) > 0);
  // Distinct failing rules, which is the number of problems to fix. Falls
  // back to counting them here for scans recorded before the field existed.
  const issueCount =
    scan.issueCount ??
    new Set(scan.pages.flatMap((p) => p.violations.map((v) => v.ruleId))).size;

  // Issues, not elements, so these add up to the headline count above them.
  const severity = issueCountsBySeverity(scan.pages.flatMap((p) => p.violations));
  const summaryBadges = [
    severityBadge("Critical", severity.critical, "critical"),
    severityBadge("Serious", severity.serious, "serious"),
    severityBadge("Moderate", severity.moderate, "moderate"),
    severityBadge("Minor", severity.minor, "minor"),
  ]
    .filter(Boolean)
    .join("");

  const pageRows = scan.pages
    .map((p) => {
      const counts = issueCountsBySeverity(p.violations);
      return `
        <tr>
          <td class="url-cell">${escapeHtml(p.url)}</td>
          <td>${p.status === "FAILED" ? "Failed to load" : p.violationCount ?? 0}</td>
          <td>${counts.critical}</td>
          <td>${counts.serious}</td>
          <td>${counts.moderate}</td>
          <td>${counts.minor}</td>
        </tr>`;
    })
    .join("");

  const pageSections = pagesWithIssues
    .map((p) => {
      const groups = groupByRule(p.violations);
      const ruleBlocks = groups
        .map((g) => {
          const shown = g.targets.slice(0, MAX_TARGETS_PER_RULE);
          const remaining = g.targets.length - shown.length;
          const selectorLines = shown
            .map((t) => `<div class="selector">${escapeHtml(formatTarget(t))}</div>`)
            .join("");
          return `
            <div class="rule">
              <div class="rule-desc">${escapeHtml(g.description)}
                <span class="impact-tag impact-${g.impact.toLowerCase()}">${g.impact}</span>
              </div>
              <div class="rule-meta">Rule: ${escapeHtml(g.ruleId)} &middot; ${g.targets.length} element${
                g.targets.length === 1 ? "" : "s"
              }</div>
              ${selectorLines}
              ${remaining > 0 ? `<div class="rule-meta">+${remaining} more element${remaining === 1 ? "" : "s"}</div>` : ""}
            </div>`;
        })
        .join("");

      return `
        <div class="page-section">
          <div class="page-title">${escapeHtml(p.url)}</div>
          ${ruleBlocks}
        </div>`;
    })
    .join("");

  const platformLine =
    scan.platform === "SHOPIFY" || scan.platform === "WOOCOMMERCE"
      ? `<div class="meta-line">Platform: ${platformLabel(scan.platform)}</div>`
      : "";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Accessibility report — ${escapeHtml(scan.site.name)}</title>
<style>
  * { box-sizing: border-box; }
  /* The report is always a light document, whatever the machine
     generating it is set to. Without this, a host in dark mode renders the
     page on a dark canvas and printBackground paints it into the PDF,
     putting near-black text on a near-black page. */
  :root { color-scheme: light; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    color: #15181C;
    background: #FFFFFF;
    margin: 0;
    padding: 24px 32px;
    font-size: 13px;
    line-height: 1.5;
  }
  h1 { font-size: 22px; margin: 0 0 6px; }
  .meta-line { color: #6b7280; font-size: 12px; }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    padding-bottom: 14px;
    margin-bottom: 18px;
    border-bottom: 2px solid #FF5A1F;
  }
  .brand-mark {
    width: 13px;
    height: 22px;
    background: #FF5A1F;
    transform: skewX(-12deg);
  }
  .brand-name { font-size: 19px; font-weight: 700; letter-spacing: -0.01em; color: #15181C; }
  .brand-tag { margin-left: auto; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; }
  .headline-count { font-size: 15px; font-weight: 600; margin: 14px 0 2px; }
  .headline-sub { color: #6b7280; font-size: 12px; margin: 0 0 8px; }
  .summary { margin: 14px 0; }
  .badge {
    display: inline-block;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    margin-right: 8px;
  }
  .critical { background: #fee2e2; color: #b91c1c; }
  .serious { background: #ffedd5; color: #c2410c; }
  .moderate { background: #fef9c3; color: #854d0e; }
  .minor { background: #f3f4f6; color: #4b5563; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0 20px; font-size: 11px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #DCDFE3; vertical-align: top; }
  th { color: #6b7280; font-weight: 600; text-transform: uppercase; font-size: 10px; letter-spacing: 0.03em; }
  .url-cell { word-break: break-all; }
  .table-note { color: #6b7280; font-size: 10px; margin-top: 2px; }
  .section-heading { font-size: 16px; font-weight: 600; margin: 22px 0 4px; break-after: avoid; }
  /* Deliberately breakable. These sections run taller than a printable
     page, so page-break-inside: avoid could not be honoured anyway: all it
     did was push whole sections to the next page and leave the rest of the
     previous one blank. The individual .rule cards below are small enough
     to keep intact, and that is where keeping things together matters. */
  .page-section { margin-bottom: 14px; }
  .page-title {
    font-size: 13px;
    font-weight: 600;
    margin: 16px 0 6px;
    padding-bottom: 4px;
    border-bottom: 2px solid #FF5A1F;
    word-break: break-all;
    /* A page heading alone at the foot of a sheet is the other way this
       report wasted space. */
    break-after: avoid;
  }
  .rule { border: 1px solid #DCDFE3; border-radius: 4px; padding: 8px 10px; margin-bottom: 6px; page-break-inside: avoid; }
  .rule-desc { font-weight: 600; font-size: 12px; }
  .impact-tag {
    display: inline-block;
    margin-left: 8px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 600;
    text-transform: capitalize;
    vertical-align: middle;
  }
  .impact-critical { background: #fee2e2; color: #b91c1c; }
  .impact-serious { background: #ffedd5; color: #c2410c; }
  .impact-moderate { background: #fef9c3; color: #854d0e; }
  .impact-minor { background: #f3f4f6; color: #4b5563; }
  .rule-meta { font-size: 10px; color: #6b7280; margin: 3px 0 6px; }
  .selector {
    font-family: "SFMono-Regular", Consolas, Menlo, monospace;
    font-size: 10px;
    background: #F4F5F7;
    padding: 3px 6px;
    border-radius: 4px;
    margin: 2px 0;
    word-break: break-all;
  }
  .disclaimer {
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid #DCDFE3;
    font-size: 10px;
    color: #6b7280;
  }
  .footer { margin-top: 14px; font-size: 9px; color: #9aa0a8; text-align: center; }
</style>
</head>
<body>
  <div class="brand">
    <span class="brand-mark"></span>
    <span class="brand-name">Allcess</span>
    <span class="brand-tag">Accessibility scan report</span>
  </div>
  <h1>${escapeHtml(scan.site.name)}</h1>
  <div class="meta-line">${escapeHtml(scan.site.url)}</div>
  <div class="meta-line">
    Scanned ${scannedDate} &middot; ${scan.pagesScanned ?? 0} page${scan.pagesScanned === 1 ? "" : "s"} scanned${
      scan.truncated ? " (site has more pages than were scanned)" : ""
    }
  </div>
  ${platformLine}

  <div class="headline-count">${issueCount.toLocaleString()} issue${issueCount === 1 ? "" : "s"} to fix</div>
  <div class="headline-sub">affecting ${(scan.violationCount ?? 0).toLocaleString()} element${scan.violationCount === 1 ? "" : "s"} across ${scan.pagesScanned ?? 0} page${scan.pagesScanned === 1 ? "" : "s"}</div>

  <div class="summary">${summaryBadges || '<span class="badge minor">No issues detected</span>'}</div>

  <div class="section-heading">Pages scanned</div>
  <div class="table-note">Severity columns count issues. &ldquo;Elements&rdquo; counts how many places on the page those issues affect, so one issue can span many elements.</div>
  <table>
    <thead>
      <tr><th>Page</th><th>Elements</th><th>Critical</th><th>Serious</th><th>Moderate</th><th>Minor</th></tr>
    </thead>
    <tbody>${pageRows}</tbody>
  </table>

  ${pagesWithIssues.length > 0 ? `<div class="section-heading">Detailed findings</div>${pageSections}` : ""}

  <div class="disclaimer">
    This report summarizes issues detected by an automated accessibility scan (axe-core). It is
    not a legal compliance certification, and automated tools catch only a portion of real-world
    accessibility issues. Treat this as documentation of remediation efforts, not a guarantee of
    ADA, WCAG, or any other compliance standard.
  </div>
  <div class="footer">Generated by Allcess on ${generatedDate}</div>
</body>
</html>`;
}
