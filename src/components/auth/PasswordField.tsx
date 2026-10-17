"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputField } from "@/lib/styles";

/**
 * A password input with a reveal toggle.
 *
 * Masking every character is a usability tax: people mistype, can't tell why
 * the form rejected them, and reach for a weaker password they can type
 * reliably. NIST SP 800-63B and the GOV.UK design system both now recommend
 * offering a reveal instead. It always starts hidden, so nothing is exposed
 * without a deliberate click.
 */
export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  hint,
  minLength,
  required = true,
  id: providedId,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** "new-password" when creating one, "current-password" when signing in. */
  autoComplete: "new-password" | "current-password";
  hint?: React.ReactNode;
  minLength?: number;
  required?: boolean;
  id?: string;
}) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const hintId = `${id}-hint`;
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="block text-sm font-medium text-ink" htmlFor={id}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          // Toggling the type is what actually reveals the value. Password
          // managers key off the autocomplete attribute, not the type, so
          // this doesn't break saving or filling.
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint ? hintId : undefined}
          className={`${inputField} pr-11`}
        />
        <button
          type="button"
          // Not a submit button, and excluded from the tab order's happy path
          // is wrong here: keyboard users need this as much as anyone.
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-2 text-ink/60 transition-colors hover:bg-clay hover:text-ink focus:outline-none focus:ring-2 focus:ring-rust-deep/40"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-ink/70">
          {hint}
        </p>
      )}
    </div>
  );
}
