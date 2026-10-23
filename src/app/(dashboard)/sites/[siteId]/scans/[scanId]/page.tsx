import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ScanProgress } from "@/components/scans/ScanProgress";
import { DeleteScanButton } from "@/components/scans/DeleteScanButton";
import { ReportDownloadLink } from "@/components/scans/ReportDownloadLink";
import { ScanResultsView } from "@/components/scans/ScanResultsView";
import { FixFirst } from "@/components/scans/FixFirst";
import { SeverityBar } from "@/components/scans/SeverityBar";
import { groupIssuesAcrossPages, topPriorities } from "@/lib/scan-summary";
import { relativeTime } from "@/lib/relative-time";
import { SeverityBadge } from "@/components/SeverityBadge";
import { Favicon } from "@/components/Favicon";
import { LocalTime } from "@/components/LocalTime";
import { FadeIn } from "@/components/motion/FadeIn";
import { btnSecondary } from "@/lib/styles";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ siteId: string; scanId: string }>;
}): Promise<Metadata> {
  const { siteId, scanId } = await params;
  const session = await auth();
  if (!session?.user) return {};
  const scan = await prisma.scan.findFirst({
    where: { id: scanId, siteId, site: { userId: session.user.id } },
    select: { createdAt: true, site: { select: { name: true } } },
  });
  if (!scan) return {};
  const date = scan.createdAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return { title: `Scan of ${scan.site.name}, ${date}` };
}

export default async function ScanResultsPage({
  params,
}: {
  params: Promise<{ siteId: string; scanId: string }>;
}) {
  const { siteId, scanId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const scan = await prisma.scan.findFirst({
    where: { id: scanId, siteId, site: { userId: session.user.id } },
    include: {
      site: true,
      pages: {
        orderBy: [{ violationCount: "desc" }, { url: "asc" }],
        include: { violations: true },
      },
    },
  });
  if (!scan) notFound();

  const issueGroups = groupIssuesAcrossPages(scan.pages);
  const priorities = topPriorities(issueGroups);

  const issuesBySeverity = issueGroups.reduce(
    (acc, group) => {
      acc[group.impact as keyof typeof acc] += 1;
      return acc;
    },
    { CRITICAL: 0, SERIOUS: 0, MODERATE: 0, MINOR: 0 }
  );

  const backLink = (
    <Link
      href={`/sites/${siteId}`}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition-colors hover:text-ink"
    >
      <ArrowLeft size={15} />
      Back to {scan.site.name}
    </Link>
  );

  if (scan.status === "PENDING" || scan.status === "RUNNING") {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="flex items-center gap-3">
          <Favicon url={scan.site.url} src={scan.site.faviconUrl} size={28} />
          <h1 className="text-xl font-semibold">{scan.site.name}</h1>
        </div>
        <ScanProgress scanId={scan.id} status={scan.status} />
      </div>
    );
  }

  if (scan.status === "FAILED") {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-semibold">Scan failed</h1>
          <DeleteScanButton scanId={scan.id} redirectTo={`/sites/${siteId}`} />
        </div>
        <p className="text-sm text-sev-critical">{scan.errorMessage}</p>
      </div>
    );
  }

  return (
    <FadeIn className="space-y-8">
      {backLink}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Favicon url={scan.site.url} src={scan.site.faviconUrl} size={44} />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-rust-deep">
              <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
              Scan report
            </p>
            <h1 className="mt-2 truncate text-3xl font-semibold">
              {scan.site.name}
            </h1>
            <p className="mt-1 text-sm text-ink/60">
              {scan.completedAt && (
                <LocalTime date={scan.completedAt}>{relativeTime(scan.completedAt)}</LocalTime>
              )}
              {scan.pagesScanned != null && (
                <>
                  {" · "}
                  {scan.pagesScanned} page{scan.pagesScanned === 1 ? "" : "s"} scanned
                  {scan.truncated && ` (site has more)`}
                </>
              )}
            </p>
            {(scan.platform === "SHOPIFY" || scan.platform === "WOOCOMMERCE") && (
              <span className="mt-3 inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink/70">
                {scan.platform === "SHOPIFY" ? "Shopify" : "WooCommerce"} detected, fix guidance
                tailored below
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <ReportDownloadLink
            scanId={scan.id}
            className={btnSecondary}
          />
          <DeleteScanButton scanId={scan.id} redirectTo={`/sites/${siteId}`} />
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-4xl font-semibold tabular-nums">
              {issueGroups.length.toLocaleString()}{" "}
              <span className="text-base font-normal text-ink/60">
                issue{issueGroups.length === 1 ? "" : "s"} to fix
              </span>
            </p>
            <p className="mt-1 text-sm text-ink/60">
              affecting {(scan.violationCount ?? 0).toLocaleString()} element
              {scan.violationCount === 1 ? "" : "s"} across{" "}
              {scan.pagesScanned ?? 0} page{scan.pagesScanned === 1 ? "" : "s"}
            </p>
          </div>
          {/* Issues per severity, matching the filters below. Element totals
              live in the line above, so the two units never sit side by side
              pretending to be the same thing. */}
          <div className="text-right">
            <p className="mb-2 text-xs font-medium text-ink/60">Issues by severity</p>
            <div className="flex flex-wrap justify-end gap-2">
              <SeverityBadge label="Critical" count={issuesBySeverity.CRITICAL} color="red" />
              <SeverityBadge label="Serious" count={issuesBySeverity.SERIOUS} color="orange" />
              <SeverityBadge label="Moderate" count={issuesBySeverity.MODERATE} color="yellow" />
              <SeverityBadge label="Minor" count={issuesBySeverity.MINOR} color="gray" />
            </div>
          </div>
        </div>
        <div className="mt-5">
          <SeverityBar
            critical={issuesBySeverity.CRITICAL}
            serious={issuesBySeverity.SERIOUS}
            moderate={issuesBySeverity.MODERATE}
            minor={issuesBySeverity.MINOR}
          />
        </div>
      </div>

      {scan.violationCount === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-ok/30 bg-ok/5 px-5 py-4 text-sm font-medium text-ok">
          <CheckCircle2 size={16} />
          No issues detected across this scan.
        </div>
      ) : (
        <>
          <FixFirst priorities={priorities} />
          <ScanResultsView groups={issueGroups} pages={scan.pages} platform={scan.platform} />
        </>
      )}

      <p className="border-t border-line pt-4 text-xs text-ink/70">
        This is a summary of issues our automated scan detected. It is not a legal compliance
        certification. Automated tools catch only a portion of real-world accessibility issues.
        Treat this as documentation of your remediation efforts, not a guarantee of compliance.
      </p>
    </FadeIn>
  );
}
