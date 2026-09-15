"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { btnPrimary } from "@/lib/styles";
import { SCAN_STARTED_EVENT } from "@/lib/scan-alert";

function Spinner() {
  return (
    <svg
      className="mr-2 h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.4 0 0 5.4 0 12h4Z"
      />
    </svg>
  );
}

export function RunScanButton({ siteId, disabled }: { siteId: string; disabled?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to start scan.");
        return;
      }
      router.refresh();
      window.dispatchEvent(new Event(SCAN_STARTED_EVENT));
    } finally {
      setLoading(false);
    }
  }

  const busy = loading || disabled;

  return (
    <div className="text-right">
      <button onClick={handleClick} disabled={busy} className={btnPrimary}>
        {busy && <Spinner />}
        {disabled ? "Scan in progress…" : loading ? "Starting…" : "Run scan"}
      </button>
      {error && <p className="mt-1 text-sm text-sev-critical">{error}</p>}
    </div>
  );
}
