"use client";

import { useState } from "react";

export function NotificationsForm({ emailNotifications }: { emailNotifications: boolean }) {
  const [checked, setChecked] = useState(emailNotifications);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleChange(next: boolean) {
    const previous = checked;
    setChecked(next);
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailNotifications: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChecked(previous);
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setChecked(previous);
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <div>
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-medium text-ink">Automatic scan emails</span>
          <span className="block text-xs text-ink/70">
            An email with the results whenever a scheduled scan finishes. Scans you start yourself
            use the alert below instead.
          </span>
        </span>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => handleChange(e.target.checked)}
          className="h-5 w-5 accent-rust"
        />
      </label>
      {status === "error" && error && <p className="mt-2 text-sm text-sev-critical">{error}</p>}
    </div>
  );
}
