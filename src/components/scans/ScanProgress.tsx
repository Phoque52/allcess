"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { MAX_PAGES } from "@/lib/scan-limits";
import { primeAudio, useScanAlertEnabled, writeScanAlertEnabled } from "@/lib/scan-alert";

interface ScanStatus {
  status: string;
  pagesScanned: number | null;
  pagesFound: number | null;
  pagesTarget: number | null;
  currentUrl: string | null;
  maxPages: number;
}

/**
 * Live crawl progress: a real bar plus the URL currently being analysed.
 *
 * The previous sonar ripple looked busy but said nothing — it was the same
 * animation at page 1 and page 39. A crawl can run for minutes, so the two
 * things worth showing are how far along it is and that it's still moving
 * through actual pages.
 *
 * The denominator moves as the crawler discovers links, so the bar can slow
 * down as well as advance. That's honest: an indeterminate bar that fakes
 * smooth progress is worse than one that occasionally recalculates.
 */
export function ScanProgress({ scanId, status }: { scanId: string; status: string }) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(status);
  const [progress, setProgress] = useState<ScanStatus | null>(null);

  useEffect(() => {
    setCurrentStatus(status);
  }, [status]);

  useEffect(() => {
    if (currentStatus !== "PENDING" && currentStatus !== "RUNNING") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/scans/${scanId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data: ScanStatus = await res.json();
      setProgress(data);

      if (data.status !== "PENDING" && data.status !== "RUNNING") {
        clearInterval(interval);
        setCurrentStatus(data.status);
        router.refresh();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [scanId, currentStatus, router]);

  const active = currentStatus === "PENDING" || currentStatus === "RUNNING";
  if (!active) return null;

  const scanned = progress?.pagesScanned ?? 0;
  const target = progress?.pagesTarget ?? null;
  const pending = currentStatus === "PENDING" || target === null;
  const percent = target ? Math.min(Math.round((scanned / target) * 100), 100) : 0;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div className="rounded-lg border border-line bg-surface p-5 shadow-sm">
        <div className="flex items-baseline justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <Loader2 size={14} className="animate-spin text-rust-deep motion-reduce:animate-none" />
            {pending ? "Starting scan…" : "Scanning your site"}
          </p>
          <p className="shrink-0 text-sm tabular-nums text-ink/60">
            {pending ? "" : `${scanned} of ${target}${percent === 100 ? "" : ` (${percent}%)`}`}
          </p>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden bg-clay">
          {pending ? (
            // Nothing discovered yet, so there is no honest percentage to
            // show: a slim indeterminate sweep instead of a fake number.
            <motion.div
              className="h-full w-1/3 bg-rust motion-reduce:hidden"
              animate={{ x: ["-100%", "300%"] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : (
            <motion.div
              className="h-full bg-rust"
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          )}
        </div>

        <div className="mt-3 min-h-[1.25rem]">
          <AnimatePresence mode="wait">
            <motion.p
              key={progress?.currentUrl ?? "waiting"}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
              className="truncate font-mono text-xs text-ink/60"
              title={progress?.currentUrl ?? undefined}
            >
              {progress?.currentUrl ?? "Looking for pages to scan…"}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3">
          <p className="text-xs text-ink/60">
            We crawl up to {progress?.maxPages ?? MAX_PAGES} pages, so this can take a few minutes.
            You can leave this page and come back.
          </p>
          <AlertToggle />
        </div>
      </div>
    </motion.div>
  );
}

/** Turns the scan-finished alert on or off without a trip to Settings. */
function AlertToggle() {
  const enabled = useScanAlertEnabled();
  // Unknown until the browser setting is read; showing a guess would flicker.
  if (enabled === null) return null;

  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => {
        primeAudio();
        writeScanAlertEnabled(!enabled);
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-clay ${
        enabled ? "text-rust-deep" : "text-ink/70"
      }`}
    >
      {enabled ? <Bell size={14} aria-hidden="true" /> : <BellOff size={14} aria-hidden="true" />}
      Alert when done
    </button>
  );
}
