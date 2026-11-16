import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Clock } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RunScanButton } from "@/components/scans/RunScanButton";
import { ScanProgress } from "@/components/scans/ScanProgress";
import { DeleteScanButton } from "@/components/scans/DeleteScanButton";
import { DeleteSiteButton } from "@/components/sites/DeleteSiteButton";
import { Favicon } from "@/components/Favicon";
import { LocalTime } from "@/components/LocalTime";
import { EmptyState } from "@/components/ui/EmptyState";
import { TrendChart } from "@/components/scans/TrendChart";
import { ScheduleControl } from "@/components/sites/ScheduleControl";
import { PLANS, effectivePlan } from "@/lib/billing/plans";
import { SeverityBar } from "@/components/scans/SeverityBar";
import { relativeTime } from "@/lib/relative-time";
import { issueCountsByScan } from "@/lib/issue-counts";
import { EMPTY_SEVERITY_COUNTS } from "@/lib/severity-counts";

function ScanStatusIcon({ status }: { status: string }) {
  if (status === "COMPLETED") return <CheckCircle2 size={15} className="text-moss" />;
  if (status === "FAILED") return <XCircle size={15} className="text-sev-critical" />;
  return <Clock size={15} className="animate-pulse text-rust-deep" />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ siteId: string }>;
}): Promise<Metadata> {
  const { siteId } = await params;
  const session = await auth();
  if (!session?.user) return {};
  const site = await prisma.site.findFirst({
    where: { id: siteId, userId: session.user.id },
    select: { name: true },
  });
  return site ? { title: site.name } : {};
}

export default async function SitePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const site = await prisma.site.findFirst({
    where: { id: siteId, userId: session.user.id },
    include: { scans: { orderBy: { createdAt: "desc" } } },
  });
  if (!site) notFound();
  const owner = await prisma.user.findUnique({ where: { id: session.user.id }, select: { plan: true, createdAt: true } });

  const latest = site.scans[0] ?? null;
  const inFlight = latest !== null && (latest.status === "PENDING" || latest.status === "RUNNING");
  const lastCompleted = site.scans.find((s) => s.status === "COMPLETED") ?? null;

  // Weighted by distinct rules so the bar agrees with the "N issues to fix"
  // headline above it, rather than by element totals.
  const latestIssueCounts = lastCompleted
    ? ((await issueCountsByScan([lastCompleted.id])).get(lastCompleted.id) ??
      EMPTY_SEVERITY_COUNTS)
    : EMPTY_SEVERITY_COUNTS;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition-colors hover:text-ink"
      >
        <ArrowLeft size={15} />
        Back to your sites
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Favicon url={site.url} src={site.faviconUrl} size={44} />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-rust-deep">
              <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
              Site
            </p>
            <h1 className="mt-2 truncate text-3xl font-semibold">{site.name}</h1>
            <a
              href={site.url}
              target="_blank"
              rel="noreferrer"
              className="truncate text-sm text-ink/60 underline-offset-2 hover:text-rust-deep hover:underline"
            >
              {site.url}
            </a>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <RunScanButton siteId={site.id} disabled={inFlight} />
          <DeleteSiteButton siteId={site.id} siteName={site.name} />
        </div>
      </div>

      {inFlight && latest && <ScanProgress scanId={latest.id} status={latest.status} />}

      {lastCompleted && (
        <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">
              Latest result
            </h2>
            {lastCompleted.completedAt && (
              <LocalTime date={lastCompleted.completedAt} className="text-sm text-ink/60">
                {relativeTime(lastCompleted.completedAt)}
              </LocalTime>
            )}
          </div>
          <p className="mt-4 text-4xl font-semibold tabular-nums">
            {(lastCompleted.issueCount ?? 0).toLocaleString()}{" "}
            <span className="text-base font-normal text-ink/60">
              issue{lastCompleted.issueCount === 1 ? "" : "s"} to fix
            </span>
          </p>
          <p className="mt-1 text-sm text-ink/60">
            affecting {(lastCompleted.violationCount ?? 0).toLocaleString()} element
            {lastCompleted.violationCount === 1 ? "" : "s"} across{" "}
            {lastCompleted.pagesScanned ?? 0} page
            {lastCompleted.pagesScanned === 1 ? "" : "s"}
          </p>
          <div className="mt-5">
            <SeverityBar
              critical={latestIssueCounts.critical}
              serious={latestIssueCounts.serious}
              moderate={latestIssueCounts.moderate}
              minor={latestIssueCounts.minor}
            />
          </div>
          <Link
            href={`/sites/${site.id}/scans/${lastCompleted.id}`}
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
          >
            View full report
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <ScheduleControl
        siteId={site.id}
        scanFrequency={site.scanFrequency}
        nextScanAt={site.nextScanAt}
        allowedFrequencies={PLANS[owner ? effectivePlan(owner) : "FREE"].frequencies}
      />

      <TrendChart scans={site.scans} />

      <section>
        <h2 className="mb-4 text-base font-semibold text-ink">
          Scan history
        </h2>
        {site.scans.length === 0 ? (
          <EmptyState
            title="No scans yet"
            description="Run your first scan above to see results here."
          />
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface shadow-sm">
            {site.scans.map((scan) => (
              <li
                key={scan.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-clay/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ScanStatusIcon status={scan.status} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      <LocalTime date={scan.createdAt}>{relativeTime(scan.createdAt)}</LocalTime>
                    </p>
                    <p className="text-xs text-ink/60">
                      {scan.status === "COMPLETED" && scan.pagesScanned
                        ? `${(scan.issueCount ?? 0).toLocaleString()} issue${scan.issueCount === 1 ? "" : "s"} · ${(scan.violationCount ?? 0).toLocaleString()} elements · ${scan.pagesScanned} page${scan.pagesScanned === 1 ? "" : "s"}${scan.truncated ? "+" : ""}`
                        : scan.status === "FAILED"
                          ? (scan.errorMessage ?? "Scan failed")
                          : "In progress"}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {scan.status === "COMPLETED" && (
                    <Link
                      href={`/sites/${site.id}/scans/${scan.id}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
                    >
                      View
                      <ArrowRight size={14} />
                    </Link>
                  )}
                  {scan.status !== "PENDING" && scan.status !== "RUNNING" && (
                    <DeleteScanButton scanId={scan.id} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
