import "server-only";
import { prisma } from "@/lib/prisma";
import { EMPTY_SEVERITY_COUNTS, type SeverityCounts } from "@/lib/severity-counts";

export type { SeverityCounts };

/**
 * Distinct failing rules per severity, for each of the given scans.
 *
 * The `criticalCount`/`seriousCount` columns on Scan and ScanPage count
 * failing *elements*, which is a far larger number than the number of
 * problems to fix. Anything user-facing that talks in "issues" has to come
 * through here instead, otherwise a card ends up showing "5 issues" beside a
 * bar weighted by 478 elements and the two silently disagree.
 */
export async function issueCountsByScan(
  scanIds: string[]
): Promise<Map<string, SeverityCounts>> {
  const result = new Map<string, SeverityCounts>();
  if (scanIds.length === 0) return result;

  // One row per (scan, rule, severity), so counting rows counts distinct rules.
  const rows = await prisma.violation.groupBy({
    by: ["scanId", "ruleId", "impact"],
    where: { scanId: { in: scanIds } },
  });

  for (const row of rows) {
    const counts = result.get(row.scanId) ?? { ...EMPTY_SEVERITY_COUNTS };
    switch (row.impact) {
      case "CRITICAL":
        counts.critical += 1;
        break;
      case "SERIOUS":
        counts.serious += 1;
        break;
      case "MODERATE":
        counts.moderate += 1;
        break;
      case "MINOR":
        counts.minor += 1;
        break;
    }
    result.set(row.scanId, counts);
  }

  return result;
}
