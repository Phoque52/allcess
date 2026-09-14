import type { Scan } from "@prisma/client";

/**
 * Ranks a site's latest scan into "how urgently does this need attention"
 * tiers, lowest number first: a broken scan or real critical findings sort
 * above a clean site or one that hasn't been scanned yet. This is what
 * turns "a list of sites" into a portfolio view — with one site it doesn't
 * matter, with twenty client sites it's the difference between scrolling
 * to find the fire and seeing it first.
 */
function tierFor(lastScan: Scan | undefined): number {
  if (!lastScan) return 5; // never scanned — unknown risk, but nothing confirmed broken
  if (lastScan.status === "FAILED") return 0; // couldn't even be scanned
  if (lastScan.status !== "COMPLETED") return 4; // pending/running
  if ((lastScan.criticalCount ?? 0) > 0) return 1;
  if ((lastScan.seriousCount ?? 0) > 0) return 2;
  if ((lastScan.moderateCount ?? 0) > 0 || (lastScan.minorCount ?? 0) > 0) return 3;
  return 4; // completed, zero issues found
}

function severityScore(lastScan: Scan | undefined): number {
  if (!lastScan) return 0;
  return (
    (lastScan.criticalCount ?? 0) * 1000 +
    (lastScan.seriousCount ?? 0) * 100 +
    (lastScan.moderateCount ?? 0) * 10 +
    (lastScan.minorCount ?? 0)
  );
}

export function sortSitesByAttention<T extends { scans: Scan[] }>(sites: T[]): T[] {
  return [...sites].sort((a, b) => {
    const scanA = a.scans[0];
    const scanB = b.scans[0];
    const tierDiff = tierFor(scanA) - tierFor(scanB);
    if (tierDiff !== 0) return tierDiff;
    return severityScore(scanB) - severityScore(scanA);
  });
}
