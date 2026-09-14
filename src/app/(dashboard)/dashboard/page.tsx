import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddSiteForm } from "@/components/sites/AddSiteForm";
import { SiteList } from "@/components/sites/SiteList";
import { PortfolioSummary } from "@/components/sites/PortfolioSummary";
import { PageHeader } from "@/components/ui/PageHeader";
import { sortSitesByAttention } from "@/lib/site-priority";
import { issueCountsByScan } from "@/lib/issue-counts";
import { EMPTY_SEVERITY_COUNTS } from "@/lib/severity-counts";

export const metadata = { title: "Your sites" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sites = await prisma.site.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { scans: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const sortedSites = sortSitesByAttention(sites);

  // Per-severity counts of distinct rules, so the summary can talk in a
  // single unit. The stored `criticalCount`/`seriousCount` fields count
  // failing elements, which is a different (and much larger) number, and
  // mixing the two in one row of stats is what made the old card unreadable.
  const latestScanIds = sites
    .map((site) => site.scans[0])
    .filter((scan) => scan?.status === "COMPLETED")
    .map((scan) => scan!.id);

  // Keyed by scan, so each site card can show its own split as well as the
  // portfolio total.
  const countsByScan = await issueCountsByScan(latestScanIds);

  const issuesBySeverity = [...countsByScan.values()].reduce(
    (acc, counts) => ({
      CRITICAL: acc.CRITICAL + counts.critical,
      SERIOUS: acc.SERIOUS + counts.serious,
      MODERATE: acc.MODERATE + counts.moderate,
      MINOR: acc.MINOR + counts.minor,
    }),
    { CRITICAL: 0, SERIOUS: 0, MODERATE: 0, MINOR: 0 }
  );

  const siteIssueCounts = Object.fromEntries(
    sortedSites.map((site) => {
      const scan = site.scans[0];
      return [site.id, (scan && countsByScan.get(scan.id)) ?? EMPTY_SEVERITY_COUNTS];
    })
  );

  const portfolio = sites.reduce(
    (acc, site) => {
      const scan = site.scans[0];
      if (!scan) {
        acc.neverScanned += 1;
      } else if (scan.status === "FAILED") {
        acc.failedCount += 1;
      } else if (scan.status === "COMPLETED") {
        acc.issues += scan.issueCount ?? 0;
        acc.elements += scan.violationCount ?? 0;
        if ((scan.criticalCount ?? 0) > 0) acc.sitesNeedingAttention += 1;
      }
      return acc;
    },
    { issues: 0, elements: 0, neverScanned: 0, failedCount: 0, sitesNeedingAttention: 0 }
  );

  // An empty account has exactly one useful action, so the form opens itself.
  if (sites.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow="Dashboard"
          title="Add your first site"
          description="Point Allcess at a URL and it will crawl the site and report what it finds."
        />
        <AddSiteForm startOpen />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Your sites"
        description={`${sites.length} site${sites.length === 1 ? "" : "s"} monitored`}
        actions={<AddSiteForm />}
      />

      <PortfolioSummary
        totalSites={sites.length}
        critical={issuesBySeverity.CRITICAL}
        serious={issuesBySeverity.SERIOUS}
        moderate={issuesBySeverity.MODERATE}
        minor={issuesBySeverity.MINOR}
        issues={portfolio.issues}
        elements={portfolio.elements}
        neverScanned={portfolio.neverScanned}
        failedCount={portfolio.failedCount}
        sitesNeedingAttention={portfolio.sitesNeedingAttention}
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink/60">
          Sorted by what needs attention
        </h2>
        <SiteList sites={sortedSites} issueCounts={siteIssueCounts} />
      </section>
    </div>
  );
}
