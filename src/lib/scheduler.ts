import { prisma } from "@/lib/prisma";
import { scanQueue } from "@/lib/scan-queue";
import { runScan } from "@/lib/scan-runner";
import { recoverScansOnStartup, failStalledScans } from "@/lib/scan-recovery";
import { envPositiveInt } from "@/lib/env";
import { PLANS, effectivePlan } from "@/lib/billing/plans";

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

// How often we check for sites that are due for an automatic scan. Coarse
// on purpose: no schedule here needs minute-level precision, and this can be
// overridden for testing.
const TICK_MS = envPositiveInt(process.env.SCHEDULER_TICK_MS, 5 * 60 * 1000);

/** Every frequency the scheduler acts on, and how far ahead each one reschedules. */
export const RECURRING_FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"] as const;

export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number];

/**
 * Months and years are added on the calendar rather than as fixed multiples
 * of a day, so a monthly scan set on the 3rd keeps landing on the 3rd instead
 * of drifting backwards a couple of days a year.
 */
export function nextRunAt(frequency: RecurringFrequency, from: Date = new Date()): Date {
  const next = new Date(from);
  switch (frequency) {
    case "DAILY":
      return new Date(from.getTime() + DAY_MS);
    case "WEEKLY":
      return new Date(from.getTime() + WEEK_MS);
    case "MONTHLY":
      next.setMonth(next.getMonth() + 1);
      return next;
    case "YEARLY":
      next.setFullYear(next.getFullYear() + 1);
      return next;
  }
}

/**
 * Finds sites whose scheduled scan is due, kicks each one off through the
 * same queue manual "Run scan" clicks use, and immediately reschedules
 * `nextScanAt` so a slow crawl can't cause the same site to be picked up
 * again on the next tick before it finishes.
 */
export async function runDueScans(): Promise<void> {
  const now = new Date();

  const dueSites = await prisma.site.findMany({
    where: {
      scanFrequency: { in: [...RECURRING_FREQUENCIES] },
      nextScanAt: { lte: now },
      // Same rule as a manual scan: nothing runs on an unconfirmed address,
      // which also keeps results emails away from addresses that may bounce.
      user: { emailVerified: { not: null } },
    },
    include: { user: { select: { plan: true, createdAt: true } } },
  });

  for (const site of dueSites) {
    const inFlight = await prisma.scan.findFirst({
      where: { siteId: site.id, status: { in: ["PENDING", "RUNNING"] } },
    });

    // Push the schedule forward regardless, so a site stuck mid-scan
    // doesn't get re-checked (and skipped) every tick until it finishes.
    await prisma.site.update({
      where: { id: site.id },
      data: { nextScanAt: nextRunAt(site.scanFrequency as RecurringFrequency, now) },
    });

    if (inFlight) continue;

    // A schedule the owner's plan no longer covers (after a downgrade or a
    // cancellation) is kept but doesn't run, so upgrading again resumes it.
    if (!PLANS[effectivePlan(site.user)].frequencies.includes(site.scanFrequency)) continue;

    const scan = await prisma.scan.create({ data: { siteId: site.id, status: "PENDING", scheduled: true } });
    scanQueue.enqueue(() => runScan(scan.id));
  }
}

const globalForScheduler = globalThis as unknown as { schedulerStarted?: boolean };

// Checked more often than the schedule itself: after a deploy, a scan the
// previous server was running should free its site within minutes, not
// wait for the next five-minute tick on top of the stale window.
const RECOVERY_TICK_MS = 60 * 1000;

export function startScheduler(): void {
  if (globalForScheduler.schedulerStarted) return;
  globalForScheduler.schedulerStarted = true;

  recoverScansOnStartup().catch((err) => console.error("Scan recovery on startup failed", err));

  setInterval(() => {
    runDueScans().catch((err) => console.error("Scheduler tick failed", err));
  }, TICK_MS);

  setInterval(() => {
    failStalledScans().catch((err) => console.error("Stalled scan check failed", err));
  }, RECOVERY_TICK_MS);
}
