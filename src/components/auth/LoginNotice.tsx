"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2, Info } from "lucide-react";

/**
 * Explains why someone landed back on the login page. Several flows redirect
 * here after deliberately invalidating the session (password change, password
 * reset, email change), and without a word of explanation that reads as the
 * app having logged you out at random.
 */
const NOTICES: Record<string, { text: string; tone: "success" | "info" }> = {
  "password=changed": {
    text: "Password changed. Sign in again with your new password.",
    tone: "success",
  },
  "password=reset": {
    text: "Your password has been reset. Sign in with your new password.",
    tone: "success",
  },
  "email=changed": {
    text: "Email address confirmed. Sign in with your new address.",
    tone: "success",
  },
};

export function LoginNotice() {
  const params = useSearchParams();

  const key = ["password", "email"]
    .map((name) => (params.get(name) ? `${name}=${params.get(name)}` : null))
    .find((candidate) => candidate && NOTICES[candidate]);

  const notice = key ? NOTICES[key] : null;
  if (!notice) return null;

  const success = notice.tone === "success";

  return (
    <div
      role="status"
      className={`mb-6 flex items-start gap-2.5 rounded-md border p-3 text-sm ${
        success ? "border-moss/30 bg-moss/5 text-ink" : "border-line bg-clay/40 text-ink"
      }`}
    >
      {success ? (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-moss" />
      ) : (
        <Info size={16} className="mt-0.5 shrink-0 text-ink/60" />
      )}
      <p>{notice.text}</p>
    </div>
  );
}
