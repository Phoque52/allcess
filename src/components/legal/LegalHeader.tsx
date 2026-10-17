import { LEGAL_LAST_UPDATED } from "@/lib/site-meta";
import { Logo } from "@/components/Logo";

/**
 * Letterhead for the legal pages: the logo lockup over the document title,
 * the same arrangement the PDF report opens with. Shared so Terms and
 * Privacy can't drift apart, and so a third legal page gets it for free.
 */
export function LegalHeader({ title }: { title: string }) {
  return (
    <header className="border-b border-line pb-8">
      <Logo size="lg" />
      <p className="mt-8 text-sm font-medium text-rust-deep">Legal</p>
      <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-ink/70">Last updated: {LEGAL_LAST_UPDATED}</p>
    </header>
  );
}
