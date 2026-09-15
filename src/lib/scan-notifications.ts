import { prisma } from "@/lib/prisma";
import { sendScheduledScanFailed, sendScheduledScanResults } from "@/lib/email";
import { SITE_URL } from "@/lib/site-meta";

/**
 * Emails the owner how a scheduled scan went, if they want scan emails.
 * Called once the result is saved. Best effort: nothing here can fail or
 * change the scan itself.
 *
 * Scans a server restart cut off aren't emailed. That failure is ours, not
 * the site's, and every deploy would otherwise send one.
 */
export async function notifyScheduledScanFinished(scanId: string): Promise<void> {
  try {
    const scan = await prisma.scan.findUnique({
      where: { id: scanId },
      select: {
        id: true,
        status: true,
        scheduled: true,
        createdAt: true,
        errorMessage: true,
        pagesScanned: true,
        truncated: true,
        issueCount: true,
        violationCount: true,
        site: {
          select: { id: true, name: true, url: true, user: { select: { email: true, emailNotifications: true } } },
        },
      },
    });
    if (!scan?.scheduled || !scan.site.user.emailNotifications) return;

    const { site } = scan;
    const settingsUrl = `${SITE_URL}/settings`;

    if (scan.status === "FAILED") {
      await sendScheduledScanFailed(site.user.email, {
        siteName: site.name,
        siteUrl: site.url,
        sitePageUrl: `${SITE_URL}/sites/${site.id}`,
        settingsUrl,
        reason: scan.errorMessage ?? "Something went wrong while scanning this site.",
      });
      return;
    }
    if (scan.status !== "COMPLETED") return;

    const [rules, previous] = await Promise.all([
      // One row per failing rule and severity, so counting rows counts
      // issues to fix rather than affected elements.
      prisma.violation.groupBy({ by: ["ruleId", "impact"], where: { scanId } }),
      prisma.scan.findFirst({
        where: { siteId: site.id, status: "COMPLETED", createdAt: { lt: scan.createdAt } },
        orderBy: { createdAt: "desc" },
        select: { issueCount: true },
      }),
    ]);

    const severity = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    for (const { impact } of rules) {
      if (impact === "CRITICAL") severity.critical++;
      else if (impact === "SERIOUS") severity.serious++;
      else if (impact === "MODERATE") severity.moderate++;
      else severity.minor++;
    }

    await sendScheduledScanResults(site.user.email, {
      siteName: site.name,
      siteUrl: site.url,
      reportUrl: `${SITE_URL}/sites/${site.id}/scans/${scan.id}`,
      settingsUrl,
      pagesScanned: scan.pagesScanned ?? 0,
      truncated: scan.truncated,
      issueCount: scan.issueCount ?? 0,
      elementCount: scan.violationCount ?? 0,
      severity,
      previousIssueCount: previous?.issueCount ?? null,
    });
  } catch (err) {
    console.error(`[email] couldn't send the results of scheduled scan ${scanId}`, err);
  }
}
