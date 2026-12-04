import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getRemediation } from "@/lib/remediation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/outreach/config";
import { summarizeScan } from "@/lib/outreach/summary";
import { SeverityBadge } from "@/components/SeverityBadge";
import { LocalTime } from "@/components/LocalTime";
import { btnPrimary, card, textLink } from "@/lib/styles";

export const dynamic = "force-dynamic";

// Reached only through the link in one email: kept out of search engines,
// and the token in the address is what makes it private.
export const metadata = {
  title: "Your free accessibility report",
  robots: { index: false, follow: false },
};

const SEVERITY_LABEL: Record<string, string> = {
  CRITICAL: "Critical",
  SERIOUS: "Serious",
  MODERATE: "Moderate",
  MINOR: "Minor",
};

const SEVERITY_COLOR = {
  CRITICAL: "red",
  SERIOUS: "orange",
  MODERATE: "yellow",
  MINOR: "gray",
} as const;

/** The store's own platform, when the scan recognised one. */
function platformNameOf(platform: string | null): string | null {
  if (platform === "SHOPIFY") return "Shopify";
  if (platform === "WOOCOMMERCE") return "WooCommerce";
  return null;
}

/** Just the path, so a long product URL doesn't break the layout. */
function pathOf(url: string): string {
  try {
    const { pathname, search } = new URL(url);
    const path = pathname + search;
    return !path || path === "/" ? "Home page" : path;
  } catch {
    return url;
  }
}

export default async function FreeReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prospect = await prisma.prospect.findUnique({ where: { token } });
  if (!prospect?.scanId) notFound();

  const summary = await summarizeScan(prospect.scanId);
  if (!summary) notFound();
  const platformName = platformNameOf(summary.platform);

  // Counted for the outreach dashboard. Some company mail systems open links
  // to check them for malware, so a view is a good sign, not proof.
  // An admin checking the report isn't the prospect reading it.
  const session = await auth();
  const viewer = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { email: true } })
    : null;
  if (!isAdminEmail(viewer?.email)) await prisma.prospect.update({
    where: { id: prospect.id },
    data: {
      reportViews: { increment: 1 },
      reportFirstViewedAt: prospect.reportFirstViewedAt ?? new Date(),
    },
  });

  return (
    <article className="space-y-8">
      <header>
        <p className="text-sm font-medium text-rust-deep">Free accessibility report</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{prospect.domain}</h1>
        <p className="mt-3 text-sm leading-6 text-ink/70">
          Scanned {summary.pagesScanned} {summary.pagesScanned === 1 ? "page" : "pages"}
          {summary.completedAt && (
            <>
              {" "}
              on <LocalTime date={summary.completedAt.toISOString()} format="date" />
            </>
          )}{" "}
          with axe-core, the same open-source engine browser accessibility tools use, checking
          against WCAG 2.2.
        </p>
      </header>

      <section className={`${card} p-6 sm:p-8`}>
        <p className="text-5xl font-semibold tabular-nums">{summary.issueCount}</p>
        <p className="mt-1 text-sm text-ink/70">
          {summary.issueCount === 1 ? "accessibility issue" : "accessibility issues"} to fix, across{" "}
          {summary.violationCount} {summary.violationCount === 1 ? "place" : "places"} on the site
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <SeverityBadge label="Critical" count={summary.bySeverity.critical} color="red" />
          <SeverityBadge label="Serious" count={summary.bySeverity.serious} color="orange" />
          <SeverityBadge label="Moderate" count={summary.bySeverity.moderate} color="yellow" />
          <SeverityBadge label="Minor" count={summary.bySeverity.minor} color="gray" />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">What we found</h2>
        <p className="mt-1 text-sm text-ink/70">
          Most urgent first. Each one is usually a single fix in the theme
          {platformName ? `, and the notes below are written for ${platformName}` : ""}.
        </p>
        <ul className="mt-4 space-y-3">
          {summary.issues.map((issue) => {
            const fix = getRemediation(issue.ruleId, summary.platform);
            const example = issue.example;
            return (
              <li key={issue.ruleId} className={`${card} p-5`}>
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge
                    label={SEVERITY_LABEL[issue.impact] ?? issue.impact}
                    count={issue.count}
                    color={SEVERITY_COLOR[issue.impact as keyof typeof SEVERITY_COLOR] ?? "gray"}
                  />
                  <span className="text-xs text-ink/60">
                    on {issue.pages} {issue.pages === 1 ? "page" : "pages"}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink">{issue.description}</p>

                <details className="group mt-3">
                  <summary className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-rust-deep marker:content-none hover:text-rust-deeper">
                    <ChevronRight
                      size={14}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-open:rotate-90"
                    />
                    How to fix it
                  </summary>

                  <div className="mt-3 space-y-3 border-l-2 border-line pl-4 text-sm leading-6 text-ink/80">
                    {fix ? (
                      <>
                        <p>{fix.generic}</p>
                        {fix.platformNote && (
                          <p>
                            <span className="font-medium text-ink">On {platformName}: </span>
                            {fix.platformNote}
                          </p>
                        )}
                      </>
                    ) : (
                      <p>
                        We don&apos;t have a written fix for this one yet — the reference below
                        explains what the rule checks and how to satisfy it.
                      </p>
                    )}

                    {example && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium uppercase tracking-wide text-ink/50">
                          One place it happens
                        </p>
                        <p className="text-sm">
                          <a
                            href={example.pageUrl}
                            target="_blank"
                            rel="noopener nofollow"
                            className={textLink}
                          >
                            {pathOf(example.pageUrl)}
                            <ExternalLink size={12} aria-hidden="true" />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        </p>
                        {example.selector && (
                          <p className="break-all font-mono text-xs text-ink/70">{example.selector}</p>
                        )}
                        {example.html && (
                          <pre className="overflow-x-auto rounded-sm bg-clay/40 px-2 py-1.5 font-mono text-xs leading-5 text-ink/80">
                            <code>{example.html}</code>
                          </pre>
                        )}
                        {issue.count > 1 && (
                          <p className="text-xs text-ink/60">
                            and {issue.count - 1} more {issue.count - 1 === 1 ? "place" : "places"}{" "}
                            like it, usually fixed by the same edit
                          </p>
                        )}
                      </div>
                    )}

                    <p>
                      <a
                        href={issue.helpUrl}
                        target="_blank"
                        rel="noopener"
                        className={`${textLink} text-xs`}
                      >
                        Technical reference for this rule
                        <ExternalLink size={12} aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </p>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${card} p-6 sm:p-8`}>
        <h2 className="text-xl font-semibold">Keep it fixed</h2>
        <p className="mt-2 text-sm leading-6 text-ink/70">
          A theme update or a new app can bring problems back without anyone noticing. Allcess
          rescans your store on a schedule, tells you when something new breaks and keeps a dated
          record of what you found and fixed.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link href="/signup" className={btnPrimary}>
            Create a free account
          </Link>
          <Link href="/pricing" className={`${textLink} text-sm`}>
            See plans
          </Link>
        </div>
      </section>

      <p className="text-xs leading-5 text-ink/60">
        Automated scanning finds a part of what can go wrong for disabled visitors, not all of it,
        and this report isn&apos;t legal advice or a certificate of compliance. Questions? Reply to
        the email this came with, or write to hello@allcess.com.
      </p>
    </article>
  );
}
