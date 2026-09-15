"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import type { ScanFrequency } from "@prisma/client";
import { useTimeZone } from "@/components/LocalTime";
import { formatInTimeZone } from "@/lib/datetime";

const LABELS: Record<ScanFrequency, string> = {
  NONE: "Off",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};

export function ScheduleControl({
  siteId,
  scanFrequency,
  nextScanAt,
}: {
  siteId: string;
  scanFrequency: ScanFrequency;
  nextScanAt: Date | null;
}) {
  const router = useRouter();
  const timeZone = useTimeZone();
  const [frequency, setFrequency] = useState(scanFrequency);
  const [nextAt, setNextAt] = useState(nextScanAt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(next: ScanFrequency) {
    const previous = frequency;
    setFrequency(next);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/sites/${siteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanFrequency: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFrequency(previous);
        setError(data.error ?? "Couldn't update the schedule.");
        return;
      }
      setNextAt(data.nextScanAt ? new Date(data.nextScanAt) : null);
      router.refresh();
    } catch {
      setFrequency(previous);
      setError("Couldn't update the schedule. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-line bg-surface px-3 py-2">
      <label className="flex items-center gap-2 text-xs font-medium text-ink/70" htmlFor="scan-frequency">
        <Clock size={13} />
        Automatic scans
      </label>
      <select
        id="scan-frequency"
        value={frequency}
        disabled={loading}
        onChange={(e) => handleChange(e.target.value as ScanFrequency)}
        className="rounded-md border border-line bg-surface px-2 py-1 text-sm focus:border-rust focus:outline-none disabled:opacity-50"
      >
        {(Object.keys(LABELS) as ScanFrequency[]).map((value) => (
          <option key={value} value={value}>
            {LABELS[value]}
          </option>
        ))}
      </select>
      {frequency !== "NONE" && nextAt && (
        <p className="text-xs text-ink/70">Next: {formatInTimeZone(nextAt, timeZone)}</p>
      )}
      {error && <p className="text-xs text-sev-critical">{error}</p>}
    </div>
  );
}
