import "server-only";
import { prisma } from "@/lib/prisma";
import { anySendWindowOpen, dailyLimit, inSendWindow, regionOf } from "@/lib/outreach/config";
import { mailerReady, sendOutreachMessage } from "@/lib/outreach/mailer";
import { oneClickUnsubscribeUrl, unsubscribeUrl } from "@/lib/outreach/drafts";
import {
  CLOSED_STATUSES,
  draftDueFollowUps,
  finishPendingProspectScans,
  suppress,
} from "@/lib/outreach/prospects";

export function startOfUtcDay(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function sentToday(now: Date = new Date()): Promise<number> {
  return prisma.outreachEmail.count({ where: { status: "SENT", sentAt: { gte: startOfUtcDay(now) } } });
}

/**
 * Sends at most one approved email per call. Called every minute, which,
 * together with the minutes approval puts between messages, keeps sending
 * slow and steady the way a person sends mail.
 */
export async function sendNextDue(now: Date = new Date()): Promise<"sent" | "idle" | "failed"> {
  if (!anySendWindowOpen(now) || !(await mailerReady())) return "idle";
  if ((await sentToday(now)) >= dailyLimit()) return "idle";

  // Never two in quick succession, even when a batch waited for a window to
  // open: at least 4 minutes apart, usually more.
  const last = await prisma.outreachEmail.findFirst({
    where: { status: "SENT" },
    orderBy: { sentAt: "desc" },
    select: { sentAt: true },
  });
  const gapMinutes = 4 + Math.floor(Math.random() * 6);
  if (last?.sentAt && now.getTime() - last.sentAt.getTime() < gapMinutes * 60 * 1000) return "idle";

  // The oldest due email whose recipient is in their working hours now.
  const due = await prisma.outreachEmail.findMany({
    where: { status: "QUEUED", sendAfter: { lte: now } },
    orderBy: { sendAfter: "asc" },
    include: { prospect: true },
    take: 100,
  });
  const next = due.find((e) => inSendWindow(now, regionOf(e.prospect.country)));
  if (!next) return "idle";

  // Claimed atomically, so two server processes overlapping during a deploy
  // can't both send it.
  const claimed = await prisma.outreachEmail.updateMany({
    where: { id: next.id, status: "QUEUED" },
    // sendAfter doubles as the claim time, for spotting an interrupted send.
    data: { status: "SENDING", sendAfter: new Date() },
  });
  if (claimed.count === 0) return "idle";

  const { prospect } = next;
  const suppressed = await prisma.emailSuppression.findUnique({ where: { email: next.toEmail } });
  if (suppressed || CLOSED_STATUSES.includes(prospect.status)) {
    await prisma.outreachEmail.update({ where: { id: next.id }, data: { status: "CANCELLED" } });
    return "idle";
  }

  const earlier =
    next.kind === "FOLLOW_UP"
      ? await prisma.outreachEmail.findFirst({
          where: { prospectId: prospect.id, kind: "FIRST", status: "SENT" },
          select: { messageId: true, providerId: true },
        })
      : null;

  const result = await sendOutreachMessage({
    to: next.toEmail,
    subject: next.subject,
    text: next.body,
    unsubscribeUrl: unsubscribeUrl(prospect),
    oneClickUnsubscribeUrl: oneClickUnsubscribeUrl(prospect),
    inReplyTo: earlier?.messageId,
    replyToProviderId: earlier?.providerId,
  });

  if (result.ok) {
    await prisma.$transaction([
      prisma.outreachEmail.update({
        where: { id: next.id },
        data: {
          status: "SENT",
          sentAt: new Date(),
          messageId: result.messageId,
          providerId: result.providerId,
          error: null,
        },
      }),
      prisma.prospect.update({
        where: { id: prospect.id },
        data: { status: next.kind === "FIRST" ? "CONTACTED" : "FOLLOWED_UP" },
      }),
    ]);
    return "sent";
  }

  await prisma.outreachEmail.update({
    where: { id: next.id },
    data: { status: "FAILED", error: result.error },
  });
  if (result.permanent) {
    await suppress(next.toEmail, "bounced");
    await prisma.prospect.update({ where: { id: prospect.id }, data: { status: "BOUNCED" } });
  }
  return "failed";
}

/**
 * A message stuck in SENDING means the server stopped mid-send. Whether it
 * left is unknown, so it's marked failed for a person to check the Sent
 * folder, never retried automatically: a duplicate is worse than a gap.
 */
async function releaseStuckSends(now: Date): Promise<void> {
  await prisma.outreachEmail.updateMany({
    where: { status: "SENDING", sendAfter: { lt: new Date(now.getTime() - 15 * 60 * 1000) } },
    data: { status: "FAILED", error: "Interrupted while sending. Check the Sent folder before retrying." },
  });
}

export async function outreachTick(now: Date = new Date()): Promise<void> {
  await finishPendingProspectScans();
  await draftDueFollowUps(now);
  await releaseStuckSends(now);
  await sendNextDue(now);
}

const globalForOutreach = globalThis as unknown as { outreachStarted?: boolean };

export function startOutreachWorker(): void {
  if (globalForOutreach.outreachStarted) return;
  globalForOutreach.outreachStarted = true;
  setInterval(() => {
    outreachTick().catch((err) => console.error("Outreach tick failed", err));
  }, 60 * 1000);
}
