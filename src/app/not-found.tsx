import Link from "next/link";
import { btnPrimary } from "@/lib/styles";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-ink">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-rust-deep">
        <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-ink/70">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link href="/" className={`mt-6 ${btnPrimary}`}>
        Go to homepage
      </Link>
    </div>
  );
}
