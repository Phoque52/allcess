"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MailCheck } from "lucide-react";
import { btnPrimary, inputField } from "@/lib/styles";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  // Deliberately the same confirmation whether or not the address has an
  // account, so this page can't be used to find out who has one.
  if (status === "sent") {
    return (
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start gap-2.5 rounded-md border border-moss/30 bg-moss/5 p-4">
          <MailCheck size={18} className="mt-0.5 shrink-0 text-moss" />
          <div className="text-sm">
            <p className="font-medium text-ink">Check your inbox</p>
            <p className="mt-1 text-ink/70">
              If <span className="font-medium text-ink">{email}</span> has an account, a reset
              link is on its way. It expires in an hour.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setEmail("");
          }}
          className="mt-4 text-sm text-rust-deep underline transition-colors hover:text-rust-deeper"
        >
          Use a different email
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-ink" htmlFor="forgot-email">
          Email
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`mt-1.5 ${inputField}`}
        />
      </div>

      {status === "error" && error && <p className="text-sm text-sev-critical">{error}</p>}

      <button type="submit" disabled={status === "loading"} className={`w-full ${btnPrimary}`}>
        {status === "loading" ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
