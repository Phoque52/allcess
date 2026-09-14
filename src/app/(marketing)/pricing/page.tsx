import Link from "next/link";
import { Check, AlertTriangle } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { Faq, type FaqItem } from "@/components/marketing/Faq";
import { btnPrimaryClip } from "@/lib/styles";

export const metadata = {
  title: "Pricing",
  description: "Allcess pricing tiers.",
};

/**
 * PLACEHOLDER PRICING.
 *
 * Every price and limit below is invented to make the layout real. Nothing
 * here is a commitment and none of it is enforced in the product yet — there
 * is no billing, and no plan limits exist in the code. Replace before this
 * page is linked anywhere public.
 */
const TIERS = [
  {
    name: "Free",
    price: "€0",
    cadence: "forever",
    blurb: "[PLACEHOLDER] For checking a single store occasionally.",
    features: [
      "[PLACEHOLDER] 1 site",
      "[PLACEHOLDER] Manual scans only",
      "[PLACEHOLDER] Up to 100 pages per scan",
      "PDF export",
    ],
    cta: "Create a free account",
    href: "/signup",
    featured: false,
  },
  {
    name: "Store",
    price: "€[??]",
    cadence: "per month",
    blurb: "[PLACEHOLDER] For a single store that wants to stay on top of it.",
    features: [
      "[PLACEHOLDER] 1 site",
      "[PLACEHOLDER] Scheduled re-scans, weekly or monthly",
      "Platform-tailored fix guidance",
      "Trend history across scans",
    ],
    cta: "Choose Store",
    href: "/signup",
    featured: true,
  },
  {
    name: "Agency",
    price: "€[??]",
    cadence: "per month",
    blurb: "[PLACEHOLDER] For people who look after several stores.",
    features: [
      "[PLACEHOLDER] Up to 10 sites",
      "[PLACEHOLDER] Daily scheduled scans",
      "Portfolio view sorted by attention needed",
      "[PLACEHOLDER] Priority email support",
    ],
    cta: "Choose Agency",
    href: "/signup",
    featured: false,
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "What counts as a site?",
    a: "[PLACEHOLDER] One storefront domain. Decide whether staging domains and subdomains count separately before this goes live.",
  },
  {
    q: "What happens when a scan finds more than 100 pages?",
    a: "The crawl stops at 100 and the report says the site has more. That cap exists to keep scans finishing in minutes rather than hours. [PLACEHOLDER: decide whether higher tiers raise it.]",
  },
  {
    q: "Can I cancel any time?",
    a: "[PLACEHOLDER] Write this once billing exists. It should say plainly what happens to your scan history when you cancel.",
  },
  {
    q: "Do you offer a discount for charities or small traders?",
    a: "[PLACEHOLDER] Worth deciding. A visible discount for very small merchants fits the positioning well.",
  },
];

export default function PricingPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>Pricing</SectionLabel>
          <AccentHeading as="h1" className="mt-4">
            Pick the shape that matches your store
          </AccentHeading>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">
            One store or ten, the scanner is the same. The tiers differ on how many sites
            you track and how often they re-scan.
          </p>

          {/* Deliberately loud. This page should be impossible to publish by
              accident with invented numbers still on it. */}
          <div className="mt-8 flex items-start gap-2.5 rounded-md border-2 border-dashed border-sev-moderate/50 bg-sev-moderate-soft p-4">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-sev-moderate" />
            <div className="text-sm">
              <p className="font-semibold text-ink">Placeholder pricing, not live</p>
              <p className="mt-1 text-ink/70">
                Every price, limit and plan name on this page is invented to build the
                layout. There is no billing in the product yet and no limits are enforced.
                Replace this before linking the page publicly, and delete this banner.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section>
        <div className="grid gap-4 md:grid-cols-3">
          {TIERS.map((tier, i) => (
            <Reveal key={tier.name} delay={i * 0.08}>
              <HoverPanel
                glow={tier.featured}
                className={`flex h-full flex-col rounded-lg bg-surface p-6 shadow-sm ${
                  tier.featured ? "border-2 border-rust" : "border border-line"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold">{tier.name}</h2>
                  {tier.featured && (
                    <span className="rounded-full bg-rust px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-on-rust">
                      Most stores
                    </span>
                  )}
                </div>
                <p className="mt-4 text-3xl font-semibold tracking-tight">{tier.price}</p>
                <p className="text-xs text-ink/60">{tier.cadence}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{tier.blurb}</p>
                <ul className="mt-5 flex-1 space-y-2 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-ink/80">
                      <Check size={14} className="mt-0.5 shrink-0 text-moss" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href}
                  style={tier.featured ? { clipPath: btnPrimaryClip } : undefined}
                  className={`mt-6 block text-center transition-all duration-150 active:scale-[0.97] ${
                    tier.featured
                      ? "bg-rust px-5 py-2.5 text-[19px] font-bold leading-tight text-white hover:bg-rust-dark"
                      : "rounded-sm border border-ink/20 px-5 py-2.5 font-medium text-ink hover:border-ink hover:bg-ink hover:text-cream"
                  }`}
                >
                  {tier.cta}
                </Link>
              </HoverPanel>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tinted width="narrow">
        <Reveal>
          <SectionLabel>FAQ</SectionLabel>
          <AccentHeading className="mt-3">Before you pick a tier</AccentHeading>
        </Reveal>
        <Reveal delay={0.1}>
          <Faq items={FAQ_ITEMS} />
        </Reveal>
      </Section>
    </>
  );
}
