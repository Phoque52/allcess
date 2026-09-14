import { SiteHeader } from "@/components/marketing/SiteHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ScrollProgress } from "@/components/motion/ScrollProgress";

/** Shell for every public marketing page: nav, scroll indicator, footer. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <ScrollProgress />
      <SiteHeader />
      <main>{children}</main>
      <MarketingFooter />
    </div>
  );
}
