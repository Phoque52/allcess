"use client";

import { btnPrimary } from "@/lib/styles";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-ink">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-rust-deep">
        <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
        Error
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-ink/70">
        That&apos;s on us, not you. Try again, and if it keeps happening, come back later.
      </p>
      <button onClick={reset} className={`mt-6 ${btnPrimary}`}>
        Try again
      </button>
    </div>
  );
}
