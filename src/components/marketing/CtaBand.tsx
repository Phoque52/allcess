import Link from "next/link";
import { Check } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { AccentHeading, SectionLabel } from "@/components/marketing/Section";
import { btnPrimaryClip } from "@/lib/styles";

const POINTS = [
  "Crawls your whole storefront, not just the homepage",
  "Findings grouped by fix, not by page",
  "Fix guidance tailored to Shopify and WooCommerce",
  "A dated PDF record of every scan",
];

export function CtaBand() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <Reveal>
          <SectionLabel>Get started</SectionLabel>
          <AccentHeading className="mt-3">See what&apos;s actually on your site</AccentHeading>
          <p className="mt-4 max-w-xl text-ink/80">
            Add a URL and get a scan back in minutes. No plugin, no code on your site, no
            sales call.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="mt-8 grid gap-2 sm:grid-cols-2">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2 text-sm text-ink/80">
                <Check size={15} className="mt-0.5 shrink-0 text-moss" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              style={{ clipPath: btnPrimaryClip }}
              className="bg-rust px-6 py-3 text-[19px] font-bold leading-tight text-white shadow-[0_0_0_rgba(255,90,31,0)] transition-all duration-150 hover:bg-rust-dark hover:shadow-[0_0_20px_-3px_rgba(255,90,31,0.65)] active:scale-[0.97]"
            >
              Create a free account
            </Link>
            <Link
              href="/pricing"
              className="border border-ink/20 px-6 py-3 font-medium text-ink transition-all duration-150 hover:border-ink hover:bg-ink hover:text-cream active:scale-[0.97]"
            >
              See pricing
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
