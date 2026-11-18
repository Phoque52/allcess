import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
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

export default async function FreeReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prospect = await prisma.prospect.findUnique({ where: { token } });
  if (!prospect?.scanId) notFound();

  const summary = await summarizeScan(prospect.scanId);
  if (!summary) notFound();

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
        <p className="mt-1 text-sm text-ink/70">Most urgent first. Each one is usually a single fix in the theme.</p>
        <ul className="mt-4 space-y-3">
          {summary.issues.map((issue) => (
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
              <a href={issue.helpUrl} target="_blank" rel="noopener" className={`${textLink} mt-2 text-sm`}>
                How to fix it
                <ExternalLink size={13} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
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
