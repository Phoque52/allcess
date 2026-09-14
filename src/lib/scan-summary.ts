import type { Violation, ScanPage } from "@prisma/client";
import { SEVERITY_ORDER, formatTarget } from "@/lib/violations";

export interface IssueGroup {
  ruleId: string;
  impact: string;
  description: string;
  helpUrl: string;
  /** Total matching elements across the whole scan. */
  elementCount: number;
  /** Distinct pages the rule was found on, worst-affected first. */
  pages: { url: string; count: number }[];
  /** A handful of example selectors, for people who want to go look. */
  sampleTargets: string[];
}

const MAX_SAMPLES = 6;

/**
 * Rolls every violation in a scan up by rule, across all pages.
 *
 * The per-page view answers "what's wrong with this URL", which is the wrong
 * first question: one missing alt attribute in a product-card template shows
 * up as forty separate page-level findings, and fixing the template fixes all
 * forty. Grouping by rule and counting how many pages each one touches turns
 * the report into a work list ordered by leverage.
 */
export function groupIssuesAcrossPages(
  pages: (ScanPage & { violations: Violation[] })[]
): IssueGroup[] {
  const groups = new Map<
    string,
    Omit<IssueGroup, "pages"> & { pageCounts: Map<string, number> }
  >();

  for (const page of pages) {
    for (const violation of page.violations) {
      let group = groups.get(violation.ruleId);
      if (!group) {
        group = {
          ruleId: violation.ruleId,
          impact: violation.impact,
          description: violation.description,
          helpUrl: violation.helpUrl,
          elementCount: 0,
          sampleTargets: [],
          pageCounts: new Map(),
        };
        groups.set(violation.ruleId, group);
      }

      group.elementCount += 1;
      group.pageCounts.set(page.url, (group.pageCounts.get(page.url) ?? 0) + 1);
      if (group.sampleTargets.length < MAX_SAMPLES) {
        group.sampleTargets.push(formatTarget(violation.target));
      }
    }
  }

  return [...groups.values()]
    .map(({ pageCounts, ...rest }) => ({
      ...rest,
      pages: [...pageCounts.entries()]
        .map(([url, count]) => ({ url, count }))
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => {
      const severity = SEVERITY_ORDER.indexOf(a.impact) - SEVERITY_ORDER.indexOf(b.impact);
      if (severity !== 0) return severity;
      // Within a severity, the one touching more pages is the better fix.
      if (b.pages.length !== a.pages.length) return b.pages.length - a.pages.length;
      return b.elementCount - a.elementCount;
    });
}

/**
 * The few issues worth doing first: highest severity, and spread across
 * enough of the site that one template-level fix pays off repeatedly.
 */
export function topPriorities(groups: IssueGroup[], limit = 3): IssueGroup[] {
  return groups
    .filter((g) => g.impact === "CRITICAL" || g.impact === "SERIOUS")
    .slice(0, limit);
}
