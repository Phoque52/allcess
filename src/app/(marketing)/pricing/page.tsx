import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { Faq, type FaqItem } from "@/components/marketing/Faq";
import { btnPrimary, btnSecondary } from "@/lib/styles";

export const metadata = {
  title: "Pricing",
  description:
    "Allcess is free for one store and up to 25 pages. Store is €19 a month, Agency is €79 a month for up to 10 stores. Free for everyone during early access.",
};

/**
 * Early access pricing.
 *
 * The prices and limits are real, but none of it is enforced yet: there is no
 * billing (Stripe doesn't operate in Turkey, so it needs a merchant of record
 * such as Paddle or Lemon Squeezy first) and every account gets everything.
 * The early access note and the FAQ say so, and they must keep saying so until
 * limits and checkout exist.
 */
const TIERS = [
  {
    name: "Free",
    price: "€0",
    cadence: "forever",
    blurb: "For checking one store when you want to.",
    features: [
      "1 site",
      "Up to 25 pages per scan",
      "Scans when you run them",
      "Full report and PDF export",
    ],
    cta: "Create a free account",
    href: "/signup",
    featured: false,
  },
  {
    name: "Store",
    price: "€19",
    cadence: "per month, or €190 a year",
    blurb: "For a store that wants problems caught as they appear.",
    features: [
      "1 site",
      "Up to 100 pages per scan",
      "Automatic weekly or monthly scans, results by email",
      "Trend history across scans",
    ],
    cta: "Join early access",
    href: "/signup",
    featured: true,
  },
  {
    name: "Agency",
    price: "€79",
    cadence: "per month, or €790 a year",
    blurb: "For people who look after several stores.",
    features: [
      "Up to 10 sites",
      "Up to 100 pages per scan",
      "Daily automatic scans",
      "Portfolio view sorted by what needs attention",
      "Priority email support",
    ],
    cta: "Join early access",
    href: "/signup",
    featured: false,
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "What does early access mean?",
    a: "Every plan is free while billing isn't open yet, and your account gets everything on this page. When billing opens you'll hear from us at least a month ahead, you pick a plan yourself, and nothing is charged until you do.",
  },
  {
    q: "What counts as a site?",
    a: "One store address. yourstore.com and www.yourstore.com are the same site. A different domain, or a subdomain such as a staging copy, counts as another.",
  },
  {
    q: "What happens when a scan finds more pages than the plan covers?",
    a: "The scan stops at the limit, 25 pages on Free and 100 on the paid plans, and the report says the site has more. The cap keeps scans finishing in minutes rather than hours.",
  },
  {
    q: "Can I cancel any time?",
    a: "Yes. There's no contract, paid plans will run month to month or by the year, and you can delete your account and everything in it from Settings whenever you like.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. Any payment can be refunded in full within 14 days, first payment or renewal, with no reason needed. The Refund Policy has the details.",
  },
  {
    q: "Do the prices include VAT?",
    a: "No. Prices are shown before VAT, which is added at checkout where it applies.",
  },
  {
    q: "Do you have a discount for charities or very small shops?",
    a: "If you run a charity or a one-person shop and the price is what's stopping you, write to hello@allcess.com and we'll work something out.",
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
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/70">
            Every plan runs the same scanner and gives the same fix guidance. They differ
            on how many stores you track, how much of each store a scan covers, and how
            often it runs on its own.
          </p>

          <div className="mt-10 flex max-w-2xl items-start gap-3 rounded-lg border border-rust/30 bg-rust/5 px-5 py-4">
            <Sparkles size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-rust-deep" />
            <p className="text-sm leading-6 text-ink/80">
              <span className="font-semibold text-ink">Early access: every plan is free for now.</span>{" "}
              Billing opens later. You&apos;ll hear from us a month before, and nothing is
              charged until you choose a plan.
            </p>
          </div>
        </Reveal>
      </Section>

      <Section>
        <div className="grid gap-6 md:grid-cols-3">
          {TIERS.map((tier, i) => (
            <Reveal key={tier.name} delay={i * 0.08}>
              <HoverPanel
                className={`flex h-full flex-col rounded-lg bg-surface p-8 ${
                  tier.featured
                    ? "border border-rust/70 shadow-md ring-4 ring-rust/10"
                    : "border border-line shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{tier.name}</h2>
                  {tier.featured && (
                    <span className="rounded-full bg-rust/10 px-2.5 py-0.5 text-xs font-medium text-rust-deep">
                      Most stores
                    </span>
                  )}
                </div>
                <p className="mt-2 min-h-[3rem] text-sm leading-6 text-ink/70">{tier.blurb}</p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-5xl font-semibold tabular-nums">{tier.price}</span>
                </p>
                <p className="mt-1 text-sm text-ink/60">{tier.cadence}</p>
                <Link
                  href={tier.href}
                  className={`mt-8 w-full ${tier.featured ? btnPrimary : btnSecondary}`}
                >
                  {tier.cta}
                </Link>
                <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-8 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-ink/80">
                      <Check size={16} className="mt-0.5 shrink-0 text-ok" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </HoverPanel>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink/60">Prices in euros, before VAT.</p>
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
