"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { btnDangerOutline } from "@/lib/styles";

export function DeleteAccountSection() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to delete account.");
        setLoading(false);
        return;
      }
      await signOut({ redirectTo: "/" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="text-sm text-ink/70">
        Permanently delete your account, your sites, and all of your scan history. This can&apos;t
        be undone.
      </p>
      {error && <p className="mt-2 text-sm text-sev-critical">{error}</p>}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`mt-3 ${btnDangerOutline}`}
      >
        Delete account
      </button>
      <ConfirmDialog
        open={open}
        title="Delete your account?"
        description="This permanently deletes your account, every site you've added, and all of your scan history. This action cannot be undone."
        confirmLabel="Delete my account"
        loading={loading}
        onCancel={() => setOpen(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
