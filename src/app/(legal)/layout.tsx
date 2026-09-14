import { SiteHeader } from "@/components/marketing/SiteHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <div className="rounded-xl border border-line bg-surface p-8 shadow-sm sm:p-10">
          {children}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
