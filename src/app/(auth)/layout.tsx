import { SiteHeader } from "@/components/marketing/SiteHeader";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </div>
  );
}
