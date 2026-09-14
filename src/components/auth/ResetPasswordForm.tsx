"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { PasswordField } from "@/components/auth/PasswordField";
import { btnPrimary } from "@/lib/styles";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setStatus("done");
      setTimeout(() => router.push("/login?password=reset"), 1600);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (!token) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-ink/70">
          This link is missing its reset token, so it can&apos;t be used.
        </p>
        <Link
          href="/forgot-password"
          className="inline-block text-sm text-rust-deep underline transition-colors hover:text-rust-deeper"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (status === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start gap-2.5 rounded-sm border border-moss/30 bg-moss/5 p-4 text-sm"
      >
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-moss" />
        <div>
          <p className="font-medium text-ink">Password updated</p>
          <p className="mt-1 text-ink/70">
            Every other device has been signed out. Taking you to the login page…
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PasswordField
        id="new-password"
        label="New password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        minLength={10}
        hint="At least 10 characters. This signs out all your other devices."
      />

      {status === "error" && (
        <div className="space-y-1">
          <p className="text-sm text-sev-critical">{error}</p>
          <Link
            href="/forgot-password"
            className="inline-block text-xs text-rust-deep underline transition-colors hover:text-rust-deeper"
          >
            Request a new link
          </Link>
        </div>
      )}

      <button type="submit" disabled={status === "loading"} className={`w-full ${btnPrimary}`}>
        {status === "loading" ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}
