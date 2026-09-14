"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function DeleteScanButton({
  scanId,
  redirectTo,
}: {
  scanId: string;
  /** If set, navigate here after deleting (e.g. deleting from the scan's own results page). */
  redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/scans/${scanId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to delete scan.");
        setLoading(false);
        return;
      }
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Delete scan"
        title="Delete scan"
        className="inline-flex items-center justify-center rounded-md p-1.5 text-sev-critical transition-colors hover:bg-sev-critical-soft hover:text-sev-critical"
      >
        <Trash2 size={15} />
      </button>
      {error && <p className="mt-1 text-xs text-sev-critical">{error}</p>}
      <ConfirmDialog
        open={open}
        title="Delete this scan?"
        description="This permanently removes this scan and its results. This can't be undone."
        confirmLabel="Delete scan"
        loading={loading}
        onCancel={() => setOpen(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
