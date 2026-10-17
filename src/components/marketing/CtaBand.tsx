import Link from "next/link";
import { Check } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { AccentHeading, SectionLabel } from "@/components/marketing/Section";
import { btnPrimaryLg, btnSecondaryLg } from "@/lib/styles";

const POINTS = [
  "Crawls your whole storefront, not just the homepage",
  "Findings grouped by fix, not by page",
  "Fix guidance tailored to Shopify and WooCommerce",
  "A dated PDF record of every scan",
];

export function CtaBand() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-page px-6 py-20 md:py-24 lg:px-8">
        <Reveal>
          <div className="grid gap-10 rounded-xl border border-line bg-surface p-8 shadow-sm md:p-12 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-16">
            <div>
              <SectionLabel>Get started</SectionLabel>
              <AccentHeading className="mt-3">See what&apos;s actually on your site</AccentHeading>
              <p className="mt-4 max-w-xl text-lg text-ink/70">
                Add a URL and get a scan back in minutes. No plugin, no code on your site, no
                sales call.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className={btnPrimaryLg}>
                  Create a free account
                </Link>
                <Link href="/pricing" className={btnSecondaryLg}>
                  See pricing
                </Link>
              </div>
            </div>
            <ul className="space-y-4 border-line lg:border-l lg:pl-12">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-ink/80">
                  <Check size={16} className="mt-0.5 shrink-0 text-ok" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
