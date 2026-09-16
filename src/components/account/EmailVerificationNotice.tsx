"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

type SendState = "idle" | "sending" | "sent" | "error";

/**
 * Sits at the top of the app until the address on the account is confirmed.
 * Not a blocking screen: someone who mistyped their address needs to be able
 * to reach Settings and correct it.
 */
export function EmailVerificationNotice({ email, verified }: { email: string; verified: boolean }) {
  const params = useSearchParams();
  const [state, setState] = useState<SendState>("idle");
  const [error, setError] = useState<string | null>(null);

  if (verified) {
    if (params.get("verify") !== "confirmed") return null;
    return (
      <p
        role="status"
        className="mb-6 flex items-center gap-2 rounded-lg border border-ok/40 bg-surface p-3 text-sm text-ink shadow-sm"
      >
        <CheckCircle2 size={16} aria-hidden="true" className="shrink-0 text-ok" />
        Email confirmed. Everything is unlocked.
      </p>
    );
  }

  async function resend() {
    setState("sending");
    setError(null);
    const res = await fetch("/api/account/email/verify", { method: "POST" }).catch(() => null);
    if (!res?.ok) {
      const data = await res?.json().catch(() => null);
      setError(data?.error ?? "Couldn't send it. Check your connection and try again.");
      setState("error");
      return;
    }
    setState("sent");
  }

  return (
    <section
      aria-label="Email confirmation"
      className="mb-6 rounded-lg border border-line bg-surface p-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-sev-moderate" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Confirm your email address</p>
          <p className="mt-0.5 text-sm text-ink/70">
            {params.get("verify") === "invalid"
              ? "That link has expired or was already used. Send yourself a new one."
              : <>We sent a link to <span className="font-medium text-ink">{email}</span>. Until you open it, scans stay locked and we won{"'"}t email you.</>}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={resend}
              disabled={state === "sending" || state === "sent"}
              className="rounded-sm border border-line-strong px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-rust hover:bg-clay/60 disabled:opacity-60"
            >
              {state === "sending" ? "Sending…" : state === "sent" ? "Sent" : "Send it again"}
            </button>
            <Link
              href="/settings"
              className="text-xs font-medium text-rust-deep transition-colors hover:text-rust-deeper"
            >
              Wrong address? Change it in Settings
            </Link>
          </div>
          {state === "sent" && (
            <p role="status" className="mt-2 text-xs text-ink/70">
              Sent. Check your inbox, and your spam folder.
            </p>
          )}
          {error && (
            <p role="status" className="mt-2 text-xs text-sev-critical">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
