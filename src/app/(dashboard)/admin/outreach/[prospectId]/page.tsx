import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/outreach/admin";
import { reportUrl } from "@/lib/outreach/drafts";
import { PageHeader } from "@/components/ui/PageHeader";
import { LocalTime } from "@/components/LocalTime";
import {
  btnDangerOutline,
  btnPrimarySm,
  btnSecondarySm,
  card,
  fieldLabel,
  inputField,
  metaLabel,
  textLink,
} from "@/lib/styles";
import { StatusPill } from "../StatusPill";
import { deleteProspect, markStatus, rescan, retryFailed, saveDraft, unqueueOrCancel } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Prospect", robots: { index: false, follow: false } };

const EMAIL_STATUS: Record<string, string> = {
  DRAFT: "Draft, waiting for approval",
  QUEUED: "Approved, waiting to send",
  SENDING: "Sending",
  SENT: "Sent",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

const MARKS = [
  { status: "REPLIED", label: "They replied" },
  { status: "CUSTOMER", label: "They became a customer" },
  { status: "NOT_INTERESTED", label: "Not interested" },
  { status: "BOUNCED", label: "Email bounced" },
  { status: "SKIPPED", label: "Skip" },
];

export default async function ProspectPage({
  params,
  searchParams,
}: {
  params: Promise<{ prospectId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { prospectId } = await params;
  const { saved } = await searchParams;
  const prospect = await prisma.prospect.findUnique({
    where: { id: prospectId },
    include: { emails: { orderBy: { createdAt: "asc" } } },
  });
  if (!prospect) notFound();

  const scan = prospect.scanId
    ? await prisma.scan.findUnique({
        where: { id: prospect.scanId },
        select: { status: true, pagesScanned: true, completedAt: true, siteId: true, id: true },
      })
    : null;
  const everSent = prospect.emails.some((e) => e.status === "SENT");

  return (
    <div className="max-w-4xl space-y-8">
      <Link
        href="/admin/outreach"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition-colors hover:text-ink"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Outreach
      </Link>

      <PageHeader
        eyebrow={prospect.kind === "AGENCY" ? "Agency" : "Store"}
        title={prospect.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <a href={prospect.url} target="_blank" rel="noopener" className={textLink}>
              {prospect.domain}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <span>· {prospect.contactEmail}</span>
            <StatusPill status={prospect.status} />
          </span>
        }
      />

      {saved && (
        <p role="status" className={`${card} p-4 text-sm`}>
          Saved.
        </p>
      )}

      <section className="grid gap-3 sm:grid-cols-4">
        <div className={`${card} p-4`}>
          <p className={metaLabel}>Issues found</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{prospect.issueCount ?? "–"}</p>
        </div>
        <div className={`${card} p-4`}>
          <p className={metaLabel}>Pages scanned</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{scan?.pagesScanned ?? "–"}</p>
        </div>
        <div className={`${card} p-4`}>
          <p className={metaLabel}>Report opened</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{prospect.reportViews}×</p>
        </div>
        <div className={`${card} p-4`}>
          <p className={metaLabel}>First opened</p>
          <p className="mt-1 text-sm font-medium">
            {prospect.reportFirstViewedAt ? (
              <LocalTime date={prospect.reportFirstViewedAt.toISOString()} />
            ) : (
              "Not yet"
            )}
          </p>
        </div>
      </section>

      <section className={`${card} space-y-3 p-5 text-sm`}>
        <h2 className="text-base font-semibold">Details</h2>
        <p>
          Scan: {scan ? scan.status.toLowerCase() : "not started"}
          {scan?.completedAt && (
            <>
              , finished <LocalTime date={scan.completedAt.toISOString()} />
            </>
          )}
          .{" "}
          {scan?.status === "COMPLETED" && (
            <a href={reportUrl(prospect)} target="_blank" rel="noopener" className={textLink}>
              Their free report
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </p>
        {prospect.contactName && <p>Contact: {prospect.contactName}</p>}
        {prospect.source && (
          <p className="break-all">
            Email found at: <a href={prospect.source} target="_blank" rel="noopener" className={textLink}>{prospect.source}</a>
          </p>
        )}
        {prospect.notes && <p className="whitespace-pre-wrap text-ink/70">{prospect.notes}</p>}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Emails</h2>
        {prospect.emails.length === 0 && (
          <p className="mt-2 text-sm text-ink/70">No email yet. The first one is drafted when the scan finishes.</p>
        )}
        <div className="mt-4 space-y-4">
          {prospect.emails.map((e) => (
            <div key={e.id} className={`${card} p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <p className="font-medium">
                  {e.kind === "FOLLOW_UP" ? "Follow-up" : "First email"} · {EMAIL_STATUS[e.status]}
                </p>
                <p className="text-ink/60">
                  {e.sentAt ? (
                    <>Sent <LocalTime date={e.sentAt.toISOString()} /></>
                  ) : e.sendAfter && e.status === "QUEUED" ? (
                    <>Not before <LocalTime date={e.sendAfter.toISOString()} /></>
                  ) : null}
                </p>
              </div>
              {e.error && <p className="mt-2 text-sm text-sev-critical">{e.error}</p>}

              {e.status === "DRAFT" ? (
                <form action={saveDraft} className="mt-4 space-y-3">
                  <input type="hidden" name="emailId" value={e.id} />
                  <div>
                    <label htmlFor={`subject-${e.id}`} className={fieldLabel}>Subject</label>
                    <input id={`subject-${e.id}`} name="subject" defaultValue={e.subject} className={inputField} />
                  </div>
                  <div>
                    <label htmlFor={`body-${e.id}`} className={fieldLabel}>Email</label>
                    <textarea
                      id={`body-${e.id}`}
                      name="body"
                      defaultValue={e.body}
                      rows={18}
                      className={`${inputField} h-auto py-2 leading-6`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className={btnPrimarySm}>Save changes</button>
                    <button type="submit" formAction={unqueueOrCancel} className={btnSecondarySm}>Discard this draft</button>
                  </div>
                  <p className="text-xs text-ink/60">Approve it from the Outreach page, together with the rest of the batch.</p>
                </form>
              ) : (
                <>
                  <p className="mt-3 text-sm font-medium">To {e.toEmail}: {e.subject}</p>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-6 text-ink/90">{e.body}</pre>
                  {(e.status === "QUEUED" || e.status === "FAILED") && (
                    <form action={e.status === "QUEUED" ? unqueueOrCancel : retryFailed} className="mt-3">
                      <input type="hidden" name="emailId" value={e.id} />
                      <button type="submit" className={btnSecondarySm}>
                        {e.status === "QUEUED" ? "Hold it back (back to draft)" : "Back to draft to retry"}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} space-y-4 p-5`}>
        <h2 className="text-base font-semibold">Update status</h2>
        <p className="text-sm text-ink/70">
          Replies arrive in your hello@allcess.com inbox. Mark them here, which also stops any follow-up.
        </p>
        <div className="flex flex-wrap gap-2">
          {MARKS.map((m) => (
            <form key={m.status} action={markStatus}>
              <input type="hidden" name="prospectId" value={prospect.id} />
              <input type="hidden" name="status" value={m.status} />
              <button type="submit" className={btnSecondarySm} disabled={prospect.status === m.status}>
                {m.label}
              </button>
            </form>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          {["NEW", "SKIPPED", "READY"].includes(prospect.status) && (
            <form action={rescan}>
              <input type="hidden" name="prospectId" value={prospect.id} />
              <button type="submit" className={btnSecondarySm}>Scan again</button>
            </form>
          )}
          {!everSent && (
            <form action={deleteProspect}>
              <input type="hidden" name="prospectId" value={prospect.id} />
              <button type="submit" className={`${btnDangerOutline} h-9 px-3.5`}>Remove from the list</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
