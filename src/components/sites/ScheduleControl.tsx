"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import type { ScanFrequency } from "@prisma/client";
import { useTimeZone } from "@/components/LocalTime";
import { formatInTimeZone } from "@/lib/datetime";
import { inputField } from "@/lib/styles";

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
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface px-6 py-5 shadow-sm">
      <div className="min-w-0">
        <label className="flex items-center gap-2 text-base font-semibold text-ink" htmlFor="scan-frequency">
          <Clock size={16} aria-hidden="true" className="text-ink/60" />
          Automatic scans
        </label>
        <p className="mt-1 text-sm text-ink/60">
          {frequency !== "NONE" && nextAt
            ? `Next scan: ${formatInTimeZone(nextAt, timeZone)}`
            : "Scans run only when you start them."}
        </p>
        {error && <p className="mt-1 text-sm text-sev-critical">{error}</p>}
      </div>
      <select
        id="scan-frequency"
        value={frequency}
        disabled={loading}
        onChange={(e) => handleChange(e.target.value as ScanFrequency)}
        className={`${inputField} w-full cursor-pointer sm:w-48 disabled:opacity-50`}
      >
        {(Object.keys(LABELS) as ScanFrequency[]).map((value) => (
          <option key={value} value={value}>
            {LABELS[value]}
          </option>
        ))}
      </select>
    </div>
  );
}
