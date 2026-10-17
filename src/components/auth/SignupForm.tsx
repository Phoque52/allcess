"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Check, X } from "lucide-react";
import { PasswordField } from "@/components/auth/PasswordField";
import { btnPrimary, inputField } from "@/lib/styles";

export function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mismatch = confirm.length > 0 && password !== confirm;
  const matches = confirm.length > 0 && password === confirm;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) {
        router.push("/login");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-ink" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`mt-1.5 ${inputField}`}
        />
      </div>

      <PasswordField
        id="password"
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        minLength={10}
      />

      <div>
        <PasswordField
          id="confirm-password"
          label="Confirm password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          minLength={10}
        />
        {/* Live feedback so a mismatch surfaces while it can still be fixed in
            place, rather than as an error after a failed submit. */}
        {(mismatch || matches) && (
          <p
            role="status"
            className={`mt-1 flex items-center gap-1 text-xs ${
              matches ? "text-moss" : "text-sev-critical"
            }`}
          >
            {matches ? <Check size={12} /> : <X size={12} />}
            {matches ? "Passwords match" : "Passwords don't match yet"}
          </p>
        )}
      </div>

      {error && <p className="text-sm text-sev-critical">{error}</p>}

      <button type="submit" disabled={loading || mismatch} className={`w-full ${btnPrimary}`}>
        {loading ? "Creating account…" : "Sign up"}
      </button>
    </form>
  );
}
