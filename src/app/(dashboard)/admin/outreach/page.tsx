import Link from "next/link";
import type { ProspectStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/outreach/admin";
import { dailyLimit, fromEmail, inSendWindow, sendWindowUtc } from "@/lib/outreach/config";
import { getMailbox, ZOHO_SCOPES, zohoConsoleUrl } from "@/lib/outreach/zoho";
import { sentToday } from "@/lib/outreach/sender";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { LocalTime } from "@/components/LocalTime";
import { btnPrimary, btnSecondarySm, card, fieldLabel, inputField, metaLabel, textLink } from "@/lib/styles";
import { STATUS_LABEL, StatusPill } from "./StatusPill";
import {
  addOneProspect,
  approveSelected,
  connectMailbox,
  disconnectMailbox,
  importProspects,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Outreach", robots: { index: false, follow: false } };

const FILTERS: { key: string; label: string; statuses?: ProspectStatus[] }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "In progress", statuses: ["NEW", "SCANNING", "READY", "CONTACTED", "FOLLOWED_UP"] },
  { key: "replied", label: "Replied", statuses: ["REPLIED", "CUSTOMER"] },
  { key: "closed", label: "Closed", statuses: ["NOT_INTERESTED", "UNSUBSCRIBED", "BOUNCED", "SKIPPED"] },
];

export default async function OutreachPage({
  searchParams,
}: {
  searchParams: Promise<{
    filter?: string;
    imported?: string;
    skipped?: string;
    approved?: string;
    mailbox?: string;
    mailbox_error?: string;
  }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.key === params.filter) ?? FILTERS[1];

  const [mailbox, counts, totalSent, todaySent, viewed, drafts, queued, failed, prospects] = await Promise.all([
    getMailbox(),
    prisma.prospect.groupBy({ by: ["status"], _count: true }),
    prisma.outreachEmail.count({ where: { status: "SENT" } }),
    sentToday(),
    prisma.prospect.count({ where: { reportFirstViewedAt: { not: null } } }),
    prisma.outreachEmail.findMany({
      where: { status: "DRAFT" },
      orderBy: { createdAt: "asc" },
      include: { prospect: { select: { id: true, name: true, domain: true, kind: true, issueCount: true } } },
    }),
    prisma.outreachEmail.findMany({
      where: { status: { in: ["QUEUED", "SENDING"] } },
      orderBy: { sendAfter: "asc" },
      include: { prospect: { select: { id: true, domain: true } } },
    }),
    prisma.outreachEmail.count({ where: { status: "FAILED" } }),
    prisma.prospect.findMany({
      where: filter.statuses ? { status: { in: filter.statuses } } : undefined,
      orderBy: { updatedAt: "desc" },
      take: 200,
      include: {
        emails: { where: { status: "SENT" }, orderBy: { sentAt: "desc" }, take: 1, select: { sentAt: true } },
      },
    }),
  ]);

  const count = (...s: ProspectStatus[]) =>
    counts.filter((c) => s.includes(c.status)).reduce((n, c) => n + c._count, 0);
  const totalProspects = counts.reduce((n, c) => n + c._count, 0);
  const [usStart, usEnd] = sendWindowUtc("us");
  const [euStart, euEnd] = sendWindowUtc("europe");

  const stats = [
    { label: "Prospects", value: totalProspects },
    { label: "Emails sent", value: totalSent },
    { label: "Opened the report", value: viewed },
    { label: "Replied", value: count("REPLIED", "CUSTOMER") },
    { label: "Customers", value: count("CUSTOMER") },
    { label: "Unsubscribed or bounced", value: count("UNSUBSCRIBED", "BOUNCED") },
  ];

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Admin"
        title="Outreach"
        description="Stores and agencies to contact, their free reports, and every email sent."
      />

      {(params.imported || params.approved || params.skipped) && (
        <div className={`${card} space-y-1 p-4 text-sm`} role="status">
          {params.imported && <p>Added {params.imported}. Their scans are running; drafts appear below when they finish.</p>}
          {params.approved && <p>Approved {params.approved}. They&apos;ll go out a few minutes apart.</p>}
          {params.skipped && <p className="text-ink/70">Skipped: {params.skipped}</p>}
        </div>
      )}

      {/* Numbers */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-4`}>
            <p className={metaLabel}>{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      {/* Sending status */}
      <section id="mailbox" className={`${card} space-y-3 p-5 text-sm`}>
        <h2 className="text-base font-semibold">Sending</h2>
        {params.mailbox === "connected" && (
          <p role="status" className="font-medium text-ink">Mailbox connected. Approved emails will go out from it.</p>
        )}
        {mailbox ? (
          <>
            <p className="text-ink/80">
              From <strong>{mailbox.email}</strong>, through Zoho. {todaySent} of {dailyLimit()} sent today,
              one every few minutes, during the recipient&apos;s working day: US addresses between{" "}
              {usStart}:00 and {usEnd}:00 UTC{inSendWindow(undefined, "us") ? " (open now)" : " (closed now)"}, European
              ones between {euStart}:00 and {euEnd}:00 UTC
              {inSendWindow(undefined, "europe") ? " (open now)" : " (closed now)"}.
              {queued.length > 0 && ` ${queued.length} waiting to send.`}
              {failed > 0 && ` ${failed} failed: open the prospect to see why.`}
            </p>
            <form action={disconnectMailbox}>
              <button type="submit" className={btnSecondarySm}>Disconnect the mailbox</button>
            </form>
          </>
        ) : (
          <>
            <p className="text-sev-critical">
              The mailbox isn&apos;t connected yet, so nothing will be sent. Approved emails wait in the
              queue until it is.
            </p>
            {params.mailbox_error && (
              <p role="alert" className="font-medium text-sev-critical">{params.mailbox_error}</p>
            )}
            <ol className="list-decimal space-y-1 pl-5 text-ink/80">
              <li>
                Signed in to Zoho as {fromEmail()}, open the{" "}
                <a href={zohoConsoleUrl()} target="_blank" rel="noopener" className={textLink}>Zoho API console</a>{" "}
                and add a client of type <strong>Self Client</strong>.
              </li>
              <li>
                On its <strong>Generate Code</strong> tab, paste this as the scope:{" "}
                <code className="select-all rounded bg-ink/5 px-1">{ZOHO_SCOPES}</code>, choose 10 minutes, any
                description, and press Create.
              </li>
              <li>Copy the code it shows, and from the <strong>Client Secret</strong> tab the client ID and secret, into the boxes below.</li>
            </ol>
            <form action={connectMailbox} className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="clientId" className={fieldLabel}>Client ID</label>
                <input id="clientId" name="clientId" required autoComplete="off" className={inputField} />
              </div>
              <div>
                <label htmlFor="clientSecret" className={fieldLabel}>Client secret</label>
                <input id="clientSecret" name="clientSecret" type="password" required autoComplete="off" className={inputField} />
              </div>
              <div>
                <label htmlFor="code" className={fieldLabel}>Code</label>
                <input id="code" name="code" required autoComplete="off" className={inputField} />
              </div>
              <div className="sm:col-span-3">
                <button type="submit" className={btnPrimary}>Connect the mailbox</button>
              </div>
            </form>
          </>
        )}
      </section>

      {/* Drafts to approve */}
      <section>
        <h2 className="text-xl font-semibold">Ready to send</h2>
        <p className="mt-1 text-sm text-ink/70">
          Read them, untick any you don&apos;t want, then approve. Nothing is sent until you do.
        </p>
        {drafts.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No drafts waiting" description="New ones appear when a prospect's scan finishes, and follow-ups after a few days without a reply." />
          </div>
        ) : (
          <form action={approveSelected} className="mt-4 space-y-3">
            {drafts.map((d) => (
              <div key={d.id} className={`${card} flex items-start gap-3 p-4`}>
                <input
                  type="checkbox"
                  name="emailId"
                  value={d.id}
                  defaultChecked
                  aria-label={`Send to ${d.prospect.domain}`}
                  className="mt-1 h-4 w-4 shrink-0 accent-rust-deep"
                />
                <details className="group min-w-0 flex-1">
                <summary className="flex cursor-pointer list-none items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {d.prospect.name}{" "}
                      <span className="font-normal text-ink/60">
                        · {d.prospect.domain} · {d.kind === "FOLLOW_UP" ? "follow-up" : `${d.prospect.issueCount ?? "?"} issues`}
                      </span>
                    </span>
                    <span className="block truncate text-sm text-ink/70">
                      To {d.toEmail}: {d.subject}
                    </span>
                  </span>
                  <span className="text-xs text-ink/50 group-open:hidden">Show</span>
                </summary>
                <div className="mt-3 border-t border-line pt-3">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-ink/90">{d.body}</pre>
                  <Link href={`/admin/outreach/${d.prospect.id}`} className={`${textLink} mt-3 text-sm`}>
                    Edit this email
                  </Link>
                </div>
                </details>
              </div>
            ))}
            <button type="submit" className={btnPrimary}>
              Approve and send the ticked emails
            </button>
          </form>
        )}
      </section>

      {/* Pipeline */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold">Pipeline</h2>
          <nav aria-label="Filter prospects" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={`/admin/outreach?filter=${f.key}`}
                aria-current={f.key === filter.key ? "page" : undefined}
                className={`${btnSecondarySm} ${f.key === filter.key ? "border-ink/60 bg-clay" : ""}`}
              >
                {f.label}
              </Link>
            ))}
          </nav>
        </div>
        {prospects.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="Nobody here yet" description="Add prospects below, one at a time or as a CSV." />
          </div>
        ) : (
          <div className={`${card} mt-4 overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-ink/60">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Prospect</th>
                  <th scope="col" className="px-4 py-3 font-medium">Type</th>
                  <th scope="col" className="px-4 py-3 font-medium">Issues</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Last email</th>
                  <th scope="col" className="px-4 py-3 font-medium">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {prospects.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/outreach/${p.id}`} className="font-medium hover:underline">
                        {p.name}
                      </Link>
                      <span className="block text-xs text-ink/60">{p.domain} · {p.contactEmail}</span>
                    </td>
                    <td className="px-4 py-3 text-ink/80">{p.kind === "AGENCY" ? "Agency" : "Store"}</td>
                    <td className="px-4 py-3 tabular-nums">{p.issueCount ?? "–"}</td>
                    <td className="px-4 py-3"><StatusPill status={p.status} /></td>
                    <td className="px-4 py-3 text-ink/70">
                      {p.emails[0]?.sentAt ? <LocalTime date={p.emails[0].sentAt.toISOString()} format="date" /> : "–"}
                    </td>
                    <td className="px-4 py-3 text-ink/70">
                      {p.reportViews > 0 ? `Opened ${p.reportViews}×` : "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-xs text-ink/60">
          Statuses: {Object.values(STATUS_LABEL).join(", ")}. &ldquo;Opened&rdquo; counts visits to the
          free report; some company mail filters open links to check them, so treat it as a hint.
        </p>
      </section>

      {/* Add */}
      <section className="grid gap-6 lg:grid-cols-2">
        <form action={addOneProspect} className={`${card} space-y-4 p-6`}>
          <h2 className="text-lg font-semibold">Add a prospect</h2>
          <div>
            <label htmlFor="site" className={fieldLabel}>Website</label>
            <input id="site" name="site" required placeholder="examplestore.com" className={inputField} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={fieldLabel}>Name</label>
              <input id="name" name="name" placeholder="Example Store" className={inputField} />
            </div>
            <div>
              <label htmlFor="kind" className={fieldLabel}>Type</label>
              <select id="kind" name="kind" className={inputField} defaultValue="store">
                <option value="store">Store</option>
                <option value="agency">Agency</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className={fieldLabel}>Contact email</label>
              <input id="email" name="email" type="email" required placeholder="hello@examplestore.com" className={inputField} />
            </div>
            <div>
              <label htmlFor="contactName" className={fieldLabel}>Contact name (optional)</label>
              <input id="contactName" name="contactName" className={inputField} />
            </div>
          </div>
          <div>
            <label htmlFor="source" className={fieldLabel}>Where the email was found (optional)</label>
            <input id="source" name="source" placeholder="https://examplestore.com/pages/contact" className={inputField} />
          </div>
          <button type="submit" className={btnPrimary}>Add and scan</button>
        </form>

        <form action={importProspects} className={`${card} space-y-4 p-6`}>
          <h2 className="text-lg font-semibold">Import a list</h2>
          <div>
            <label htmlFor="csv" className={fieldLabel}>Paste CSV</label>
            <textarea
              id="csv"
              name="csv"
              required
              rows={9}
              spellCheck={false}
              placeholder={"website,name,type,email,contact_name,country,source,notes\nexamplestore.com,Example Store,store,hello@examplestore.com,,US,https://examplestore.com/pages/contact,"}
              className={`${inputField} h-auto py-2 font-mono text-xs`}
            />
          </div>
          <p className="text-xs leading-5 text-ink/60">
            Type is &ldquo;store&rdquo; or &ldquo;agency&rdquo;. Sites already on the list, and
            addresses that unsubscribed or bounced, are skipped automatically.
          </p>
          <button type="submit" className={btnPrimary}>Import and scan</button>
        </form>
      </section>
    </div>
  );
}
