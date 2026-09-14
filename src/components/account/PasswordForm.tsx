"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { PasswordField } from "@/components/auth/PasswordField";
import { btnPrimary } from "@/lib/styles";

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setStatus("success");
      // Changing the password invalidates every session, including this one,
      // so send the user back to sign in rather than leaving them clicking
      // around a page whose requests will start failing.
      setTimeout(() => signOut({ redirectTo: "/login?password=changed" }), 1800);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PasswordField
        id="current-password"
        label="Current password"
        value={currentPassword}
        onChange={setCurrentPassword}
        autoComplete="current-password"
      />
      <PasswordField
        id="new-password"
        label="New password"
        value={newPassword}
        onChange={setNewPassword}
        autoComplete="new-password"
        minLength={10}
        hint="At least 10 characters. Changing it signs out all your other devices."
      />

      {status === "error" && error && <p className="text-sm text-sev-critical">{error}</p>}
      {status === "success" && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-ok"
        >
          Password changed. Every other device has been signed out — taking you to the
          login page…
        </motion.p>
      )}

      <button type="submit" disabled={status === "loading"} className={btnPrimary}>
        {status === "loading" ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
