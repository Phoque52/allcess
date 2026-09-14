import { LEGAL_LAST_UPDATED } from "@/lib/site-meta";

/**
 * Letterhead for the legal pages: the logo lockup over the document title,
 * the same arrangement the PDF report opens with. Shared so Terms and
 * Privacy can't drift apart, and so a third legal page gets it for free.
 */
export function LegalHeader({ title }: { title: string }) {
  return (
    <header className="border-b-2 border-rust pb-6">
      <p className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-ink">
        <span className="inline-block h-5 w-2.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
        Allcess
      </p>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-rust-deep">Legal</p>
      <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-ink/70">Last updated: {LEGAL_LAST_UPDATED}</p>
    </header>
  );
}
