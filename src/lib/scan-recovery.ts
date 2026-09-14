import { prisma } from "@/lib/prisma";
import { scanQueue } from "@/lib/scan-queue";
import { runScan } from "@/lib/scan-runner";

/**
 * The scan queue lives in the server's memory, so a restart (every deploy,
 * any crash) loses whatever it was holding. Left alone, those scans stay
 * PENDING or RUNNING forever, and because a site with a scan in flight
 * can't be scanned again or deleted, that site is stuck for good.
 *
 * This doesn't hook the shutdown signal to tidy up on the way out. Next's
 * own SIGTERM handler calls process.exit as soon as the server has closed,
 * which would cut off any database write racing it, and a crash or an
 * out-of-memory kill sends no signal at all. Instead, a scan proves it's
 * alive by finishing pages: the crawler stamps `scannedAt` on every page it
 * completes, and no page can take anywhere near this long.
 */
const STALE_AFTER_MS = 5 * 60 * 1000;

const INTERRUPTED_MESSAGE = "This scan was interrupted by a server restart. Run it again.";

/** Fails RUNNING scans that have stopped making progress. Safe to call while other scans are live. */
export async function failStalledScans(): Promise<number> {
  // Both sides of the comparison are timestamps Prisma wrote from JS, never a
  // database now() default, so the database's own timezone can't skew it.
  const cutoff = new Date(Date.now() - STALE_AFTER_MS);

  const candidates = await prisma.scan.findMany({
    where: { status: "RUNNING", startedAt: { lt: cutoff } },
    select: {
      id: true,
      pages: { where: { scannedAt: { gte: cutoff } }, select: { id: true }, take: 1 },
    },
  });
  const stalled = candidates.filter((scan) => scan.pages.length === 0).map((scan) => scan.id);
  if (stalled.length === 0) return 0;

  const now = new Date();
  await prisma.$transaction([
    prisma.scanPage.updateMany({
      where: { scanId: { in: stalled }, status: { in: ["PENDING", "RUNNING"] } },
      data: { status: "FAILED", scannedAt: now, errorMessage: INTERRUPTED_MESSAGE },
    }),
    // Status re-checked in the write itself, so a scan that finished in the
    // moment since the read above keeps its result.
    prisma.scan.updateMany({
      where: { id: { in: stalled }, status: "RUNNING" },
      data: { status: "FAILED", completedAt: now, errorMessage: INTERRUPTED_MESSAGE },
    }),
  ]);
  return stalled.length;
}

/**
 * Run once when a server starts. Queued scans are picked up again rather
 * than failed, since nothing about them has gone wrong yet; runScan's atomic
 * claim makes it harmless if an outgoing server still has them queued too.
 */
export async function recoverScansOnStartup(): Promise<void> {
  const failed = await failStalledScans();

  const pending = await prisma.scan.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  for (const { id } of pending) scanQueue.enqueue(() => runScan(id));

  if (failed || pending.length) {
    console.log(`Scan recovery: ${failed} interrupted scan(s) failed, ${pending.length} queued scan(s) resumed`);
  }
}
