"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MailCheck, ShieldAlert } from "lucide-react";
import { btnPrimary, btnOutline, inputField } from "@/lib/styles";

export function EmailForm({
  currentEmail,
  pendingEmail,
  hasPassword,
}: {
  currentEmail: string;
  pendingEmail: string | null;
  hasPassword: boolean;
}) {
  const router = useRouter();
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/account/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail, currentPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setCurrentPassword("");
      setNewEmail("");
      setStatus("sent");
      router.refresh();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  async function handleCancel() {
    await fetch("/api/account/email", { method: "DELETE" });
    setStatus("idle");
    router.refresh();
  }

  if (!hasPassword) {
    return (
      <p className="text-sm text-ink/70">
        This account signs in with Google, so your email address is managed there.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink/70">
        Signed in as <span className="font-medium text-ink">{currentEmail}</span>
      </p>

      {pendingEmail && (
        <div className="flex items-start gap-2.5 rounded-md border border-line bg-clay/50 p-3 text-sm">
          <MailCheck size={16} className="mt-0.5 shrink-0 text-rust-deep" />
          <div className="flex-1">
            <p className="text-ink">
              Waiting on confirmation for{" "}
              <span className="font-medium">{pendingEmail}</span>. Your address stays{" "}
              {currentEmail} until that link is opened.
            </p>
            <button
              type="button"
              onClick={handleCancel}
              className="mt-2 text-xs font-medium text-rust-deep underline transition-colors hover:text-rust-deeper"
            >
              Cancel this change
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="new-email">
            New email address
          </label>
          <input
            id="new-email"
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className={`mt-1.5 ${inputField}`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="email-password">
            Current password
          </label>
          <input
            id="email-password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={`mt-1.5 ${inputField}`}
          />
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/70">
            <ShieldAlert size={12} />
            We&apos;ll email the new address to confirm it, and tell your current address
            this was requested.
          </p>
        </div>

        {status === "error" && error && <p className="text-sm text-sev-critical">{error}</p>}
        {status === "sent" && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-ok"
          >
            Check the new address for a confirmation link. It expires in an hour.
          </motion.p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={status === "loading"} className={btnPrimary}>
            {status === "loading" ? "Sending…" : "Change email"}
          </button>
          {pendingEmail && (
            <button type="button" onClick={handleCancel} className={btnOutline}>
              Cancel pending
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
