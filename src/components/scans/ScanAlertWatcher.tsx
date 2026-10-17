"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X, XCircle } from "lucide-react";
import {
  SCAN_STARTED_EVENT,
  claimAlert,
  playChime,
  primeAudio,
  readScanAlertEnabled,
} from "@/lib/scan-alert";

// Quick while something is running, slow otherwise: the idle check only
// exists to catch scheduled scans starting on their own.
const ACTIVE_POLL_MS = 4_000;
const IDLE_POLL_MS = 60_000;

interface ActiveScan {
  id: string;
  siteId: string;
  siteName: string;
}

interface FinishedScan extends ActiveScan {
  ok: boolean;
  message: string;
}

/**
 * Lives in the app layout rather than on the scan page, so the alert still
 * fires after you've started a scan and wandered off to another page.
 */
export function ScanAlertWatcher() {
  const router = useRouter();
  const watched = useRef(new Map<string, ActiveScan>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);
  const pollAgain = useRef(false);
  const [finished, setFinished] = useState<FinishedScan | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const reportFinished = useCallback(
    async (scan: ActiveScan) => {
      // Refreshed whether or not the alert is on, so dashboard cards and
      // site pages show the result without a manual reload.
      router.refresh();

      const res = await fetch(`/api/scans/${scan.id}`, { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return; // deleted while it ran
      const data: { status: string; issueCount: number | null } = await res.json();
      if (data.status !== "COMPLETED" && data.status !== "FAILED") return;
      if (!readScanAlertEnabled() || !claimAlert(scan.id)) return;

      const ok = data.status === "COMPLETED";
      const issues = data.issueCount ?? 0;
      const title = ok ? "Scan finished" : "Scan failed";
      const message = !ok
        ? `${scan.siteName}: the scan didn't complete`
        : issues === 0
          ? `${scan.siteName}: no issues found`
          : `${scan.siteName}: ${issues} issue${issues === 1 ? "" : "s"} to fix`;

      void playChime();
      setFinished({ ...scan, ok, message });
      setAnnouncement(`${title}. ${message}.`);

      if (document.hidden && "Notification" in window && Notification.permission === "granted") {
        const notification = new Notification(title, {
          body: message,
          icon: "/apple-icon.png",
          tag: `allcess-scan-${scan.id}`,
        });
        notification.onclick = () => {
          window.focus();
          router.push(`/sites/${scan.siteId}/scans/${scan.id}`);
          notification.close();
        };
      }
    },
    [router]
  );

  const poll = useCallback(async () => {
    // Focus, the start event and the timer can all ask at once; run one at a time.
    if (busy.current) {
      pollAgain.current = true;
      return;
    }
    busy.current = true;
    if (timer.current) clearTimeout(timer.current);

    try {
      const res = await fetch("/api/scans/active", { cache: "no-store" });
      if (res.ok) {
        const { scans }: { scans: ActiveScan[] } = await res.json();
        const stillRunning = new Set(scans.map((scan) => scan.id));
        for (const scan of Array.from(watched.current.values())) {
          if (!stillRunning.has(scan.id)) {
            watched.current.delete(scan.id);
            void reportFinished(scan);
          }
        }
        for (const scan of scans) watched.current.set(scan.id, scan);
      }
    } catch {
      // Offline or mid-deploy: the next poll picks up where this left off.
    } finally {
      busy.current = false;
    }

    if (pollAgain.current) {
      pollAgain.current = false;
      void poll();
      return;
    }
    timer.current = setTimeout(poll, watched.current.size > 0 ? ACTIVE_POLL_MS : IDLE_POLL_MS);
  }, [reportFinished]);

  useEffect(() => {
    void poll();

    const pollNow = () => void poll();
    const onVisibility = () => {
      if (!document.hidden) void poll();
    };

    window.addEventListener(SCAN_STARTED_EVENT, pollNow);
    window.addEventListener("focus", pollNow);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointerdown", primeAudio, { capture: true });
    window.addEventListener("keydown", primeAudio, { capture: true });

    return () => {
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener(SCAN_STARTED_EVENT, pollNow);
      window.removeEventListener("focus", pollNow);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", primeAudio, { capture: true });
      window.removeEventListener("keydown", primeAudio, { capture: true });
    };
  }, [poll]);

  const reportHref = finished ? `/sites/${finished.siteId}/scans/${finished.id}` : "";

  return (
    <>
      {/* Present from the start and only its text changes, which is what
          screen readers need to announce it reliably. */}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <AnimatePresence>
        {finished && (
          <motion.div
            key={finished.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-4 right-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-4 shadow-lg"
          >
            {/* Stays until dismissed rather than vanishing on a timer, so
                nobody has to read it against the clock. */}
            <div className="flex items-start gap-3">
              {finished.ok ? (
                <CheckCircle2 size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-ok" />
              ) : (
                <XCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-sev-critical" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">
                  {finished.ok ? "Scan finished" : "Scan failed"}
                </p>
                <p className="mt-0.5 text-sm text-ink/70">{finished.message}</p>
                <Link
                  href={reportHref}
                  onClick={() => setFinished(null)}
                  className="mt-2 inline-block text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
                >
                  {finished.ok ? "View report" : "See what went wrong"}
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setFinished(null)}
                aria-label="Dismiss"
                className="shrink-0 rounded-md p-1 text-ink/60 transition-colors hover:bg-clay hover:text-ink"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
