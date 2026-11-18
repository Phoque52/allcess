import "server-only";
import { randomBytes } from "node:crypto";
import type { Prospect, ProspectKind, ProspectStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { scanQueue } from "@/lib/scan-queue";
import { runScan } from "@/lib/scan-runner";
import { isSafeToFetch } from "@/lib/url-safety";
import { OUTREACH_OWNER_EMAIL } from "@/lib/outreach/constants";
import { summarizeScan } from "@/lib/outreach/summary";
import { firstEmail, followUpEmail } from "@/lib/outreach/drafts";
import { followUpDays } from "@/lib/outreach/config";

/** Statuses after which nobody is emailed again, and anything still waiting is cancelled. */
export const CLOSED_STATUSES: ProspectStatus[] = [
  "REPLIED",
  "CUSTOMER",
  "NOT_INTERESTED",
  "UNSUBSCRIBED",
  "BOUNCED",
  "SKIPPED",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** "https://www.Shop.com/products?x" -> { domain: "shop.com", url: "https://www.shop.com/" } */
export function parseSite(input: string): { domain: string; url: string } | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!u.hostname.includes(".")) return null;
    const host = u.hostname.toLowerCase();
    return { domain: host.replace(/^www\./, ""), url: `https://${host}/` };
  } catch {
    return null;
  }
}

async function ownerId(): Promise<string> {
  const owner = await prisma.user.upsert({
    where: { email: OUTREACH_OWNER_EMAIL },
    update: {},
    // No password and no linked sign-in: this account exists only to own the
    // sites scanned for outreach, and nobody can log in as it.
    create: { email: OUTREACH_OWNER_EMAIL, name: "Allcess outreach" },
    select: { id: true },
  });
  return owner.id;
}

export interface NewProspect {
  site: string;
  name?: string;
  kind: ProspectKind;
  email: string;
  contactName?: string;
  country?: string;
  source?: string;
  notes?: string;
}

export interface AddResult {
  added: number;
  skipped: { site: string; reason: string }[];
}

/** Adds prospects and starts their scans. Duplicates and suppressed addresses are skipped, never re-added. */
export async function addProspects(rows: NewProspect[]): Promise<AddResult> {
  const result: AddResult = { added: 0, skipped: [] };
  for (const row of rows) {
    const site = parseSite(row.site);
    const email = normalizeEmail(row.email ?? "");
    if (!site) {
      result.skipped.push({ site: row.site, reason: "not a valid website" });
      continue;
    }
    if (!EMAIL_RE.test(email)) {
      result.skipped.push({ site: row.site, reason: "no valid email" });
      continue;
    }
    if (await prisma.emailSuppression.findUnique({ where: { email } })) {
      result.skipped.push({ site: row.site, reason: "address has unsubscribed or bounced" });
      continue;
    }
    if (await prisma.prospect.findUnique({ where: { domain: site.domain } })) {
      result.skipped.push({ site: row.site, reason: "already in the list" });
      continue;
    }
    const prospect = await prisma.prospect.create({
      data: {
        domain: site.domain,
        url: site.url,
        name: row.name?.trim() || site.domain,
        kind: row.kind,
        contactEmail: email,
        contactName: row.contactName?.trim() || null,
        country: row.country?.trim() || null,
        source: row.source?.trim() || null,
        notes: row.notes?.trim() || null,
        token: randomBytes(18).toString("base64url"),
      },
    });
    result.added++;
    await startProspectScan(prospect.id);
  }
  return result;
}

export async function startProspectScan(prospectId: string): Promise<void> {
  const prospect = await prisma.prospect.findUniqueOrThrow({ where: { id: prospectId } });
  if (!(await isSafeToFetch(prospect.url))) {
    await prisma.prospect.update({
      where: { id: prospectId },
      data: { status: "SKIPPED", notes: appendNote(prospect.notes, "Address doesn't point to a public website.") },
    });
    return;
  }

  let siteId = prospect.siteId;
  if (!siteId) {
    const userId = await ownerId();
    const site = await prisma.site.upsert({
      where: { userId_url: { userId, url: prospect.url } },
      update: {},
      create: { userId, url: prospect.url, name: prospect.name },
    });
    siteId = site.id;
  }
  const scan = await prisma.scan.create({ data: { siteId, status: "PENDING" } });
  await prisma.prospect.update({
    where: { id: prospectId },
    data: { siteId, scanId: scan.id, status: "SCANNING" },
  });
  scanQueue.enqueue(async () => {
    await runScan(scan.id);
    await finishProspectScan(prospectId);
  });
}

function appendNote(existing: string | null, note: string): string {
  return existing ? `${existing}\n${note}` : note;
}

/**
 * Once a prospect's scan is done: a store with problems gets its first email
 * drafted, ready for approval. A store with nothing to fix, or one that
 * couldn't be scanned, is set aside rather than emailed about nothing.
 *
 * Called right after the scan and again from the outreach ticker, which
 * catches scans that finished after a restart.
 */
export async function finishProspectScan(prospectId: string): Promise<void> {
  const prospect = await prisma.prospect.findUnique({ where: { id: prospectId } });
  if (!prospect || prospect.status !== "SCANNING" || !prospect.scanId) return;

  const scan = await prisma.scan.findUnique({
    where: { id: prospect.scanId },
    select: { status: true, errorMessage: true },
  });
  if (!scan || scan.status === "PENDING" || scan.status === "RUNNING") return;

  if (scan.status === "FAILED") {
    await prisma.prospect.update({
      where: { id: prospectId },
      data: {
        status: "SKIPPED",
        notes: appendNote(prospect.notes, `Scan failed: ${scan.errorMessage ?? "unknown error"}`),
      },
    });
    return;
  }

  const summary = await summarizeScan(prospect.scanId);
  if (!summary) return;

  if (summary.issueCount === 0) {
    await prisma.prospect.update({
      where: { id: prospectId },
      data: { status: "SKIPPED", issueCount: 0, notes: appendNote(prospect.notes, "No issues found.") },
    });
    return;
  }

  const existingFirst = await prisma.outreachEmail.findFirst({
    where: { prospectId, kind: "FIRST", status: { not: "CANCELLED" } },
  });
  await prisma.$transaction(async (tx) => {
    await tx.prospect.update({
      where: { id: prospectId },
      data: { status: existingFirst?.status === "SENT" ? prospect.status : "READY", issueCount: summary.issueCount },
    });
    if (!existingFirst) {
      const draft = firstEmail(prospect, summary);
      await tx.outreachEmail.create({
        data: { prospectId, kind: "FIRST", toEmail: prospect.contactEmail, ...draft },
      });
    }
  });
}

/** Catches up on scans the in-process hook missed (e.g. a deploy mid-scan). */
export async function finishPendingProspectScans(): Promise<void> {
  const scanning = await prisma.prospect.findMany({ where: { status: "SCANNING" }, select: { id: true } });
  for (const p of scanning) await finishProspectScan(p.id);
}

/** Drafts a follow-up for anyone emailed `followUpDays()` ago who hasn't answered. */
export async function draftDueFollowUps(now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - followUpDays() * 24 * 60 * 60 * 1000);
  const due = await prisma.prospect.findMany({
    where: {
      status: "CONTACTED",
      emails: {
        some: { kind: "FIRST", status: "SENT", sentAt: { lte: cutoff } },
        none: { kind: "FOLLOW_UP" },
      },
    },
    include: { emails: { where: { kind: "FIRST", status: "SENT" }, take: 1 } },
  });
  for (const p of due) {
    const draft = followUpEmail(p, p.emails[0].subject);
    await prisma.outreachEmail.create({
      data: { prospectId: p.id, kind: "FOLLOW_UP", toEmail: p.contactEmail, ...draft },
    });
  }
  return due.length;
}

/**
 * Approves a batch of drafts. They're spread out a few minutes apart instead
 * of leaving in one burst; the sender also keeps to the daily limit and the
 * sending window, so approving more than a day's worth simply queues them.
 */
export async function approveDrafts(emailIds: string[], now: Date = new Date()): Promise<number> {
  const drafts = await prisma.outreachEmail.findMany({
    where: { id: { in: emailIds }, status: "DRAFT", prospect: { status: { notIn: CLOSED_STATUSES } } },
    orderBy: { createdAt: "asc" },
  });
  let at = now.getTime();
  for (const draft of drafts) {
    await prisma.outreachEmail.update({
      where: { id: draft.id },
      data: { status: "QUEUED", approvedAt: now, sendAfter: new Date(at) },
    });
    // 4 to 9 minutes between messages.
    at += (4 + Math.floor(Math.random() * 6)) * 60 * 1000;
  }
  return drafts.length;
}

/** Sets a prospect's status by hand. Closing it cancels anything not yet sent. */
export async function setProspectStatus(prospectId: string, status: ProspectStatus): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.prospect.update({ where: { id: prospectId }, data: { status } });
    if (CLOSED_STATUSES.includes(status)) {
      await tx.outreachEmail.updateMany({
        where: { prospectId, status: { in: ["DRAFT", "QUEUED"] } },
        data: { status: "CANCELLED" },
      });
    }
  });
  if (status === "BOUNCED") {
    const p = await prisma.prospect.findUnique({ where: { id: prospectId }, select: { contactEmail: true } });
    if (p) await suppress(p.contactEmail, "bounced");
  }
}

export async function suppress(email: string, reason: string): Promise<void> {
  const address = normalizeEmail(email);
  await prisma.emailSuppression.upsert({
    where: { email: address },
    update: {},
    create: { email: address, reason },
  });
}

/** Opt-out from an email link. Idempotent: clicking twice is fine. */
export async function unsubscribeByToken(token: string): Promise<Prospect | null> {
  const prospect = await prisma.prospect.findUnique({ where: { token } });
  if (!prospect) return null;
  await suppress(prospect.contactEmail, "unsubscribed");
  await setProspectStatus(prospect.id, "UNSUBSCRIBED");
  return prospect;
}
