import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { PreviewPanel } from "@/components/marketing/PreviewPanel";
import { FeatureGrid, type Feature } from "@/components/marketing/FeatureGrid";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = {
  title: "Platform",
  description:
    "How Allcess crawls a storefront, groups findings by fix, and turns a scan into a work list you can hand to a developer.",
};

const CAPABILITIES: Feature[] = [
  {
    title: "Breadth-first crawl, scoped to what you gave us",
    body: "We start at your URL and follow internal links until we hit the page cap or the time budget. Give us a domain and we take the whole site; give us a section and we stay inside it. Off-site links, assets and non-page URLs are skipped.",
    metric: "100 pages · 25 minute budget",
  },
  {
    title: "Renders like a real browser",
    body: "Pages load in headless Chrome with JavaScript executed, so themes and apps that build the DOM client-side get scanned as a visitor would see them.",
    metric: "Headless Chrome + axe-core",
  },
  {
    title: "Platform detection",
    body: "We fingerprint the storefront on the first page. When it's Shopify or WooCommerce, fix guidance switches to naming the theme files and settings you'd actually edit.",
    metric: "Shopify · WooCommerce",
  },
  {
    title: "Severity that means something",
    body: "Findings inherit axe-core's impact ratings, and the report leads with critical and serious. Everything is counted, but the order reflects what blocks people.",
    metric: "Critical → serious → moderate → minor",
  },
  {
    title: "History and trend",
    body: "Every scan is kept. The site page charts issues across scans, so a regression after a theme update shows as a line going the wrong way.",
    metric: "Every scan retained",
  },
  {
    title: "Portfolio view",
    body: "If you run more than one store, the dashboard rolls every site up and sorts by what needs attention first, so the worst site surfaces without you looking.",
    metric: "Sorted by attention needed",
  },
];

export default function PlatformPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>Platform</SectionLabel>
          <AccentHeading as="h1" className="mt-5">
            A crawler, a rules engine, and a work list
          </AccentHeading>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/70">
            Allcess is deliberately not clever. It loads your pages, runs the industry
            standard rules engine against each one, and spends its effort on the part that
            usually gets skipped: turning the output into something a person can act on.
          </p>
        </Reveal>
      </Section>

      {/* The core idea, given its own section because it is the whole product. */}
      <Section tinted>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal from="left">
            <SectionLabel>The core idea</SectionLabel>
            <AccentHeading className="mt-3">Group by fix, not by page</AccentHeading>
            <p className="mt-5 text-lg leading-8 text-ink/70">
              A scanner reports one entry per failing element. Your header appears on every
              page, so a single unlabelled button becomes forty findings. Allcess rolls
              those back up: one issue, forty pages affected, one edit to make.
            </p>
            <p className="mt-5 text-lg leading-8 text-ink/70">
              That&apos;s why our reports lead with a number of issues rather than a number
              of findings. The findings count tells you how big the mess looks. The issue
              count tells you how much work it actually is.
            </p>
          </Reveal>
          <Reveal from="right" delay={0.1}>
            <HoverPanel>
              <PreviewPanel label="allcess.com / scan report" badge="Example">
                <div className="space-y-4 p-6">
                  <div className="flex items-baseline justify-between">
                    <p className="text-3xl font-semibold tabular-nums">
                      5{" "}
                      <span className="text-base font-normal text-ink/60">issues to fix</span>
                    </p>
                    <p className="text-sm text-ink/60">40 pages scanned</p>
                  </div>
                  <p className="text-sm text-ink/60">affecting 478 elements</p>
                  <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                    <span className="w-[40%] bg-bar-critical" />
                    <span className="w-[20%] bg-bar-serious" />
                    <span className="w-[40%] bg-bar-moderate" />
                  </div>
                  <ul className="divide-y divide-line rounded-md border border-line">
                    {[
                      ["Buttons with no accessible label", "80 elements · 40 pages"],
                      ["Dropdowns with no accessible name", "40 elements · 40 pages"],
                      ["Content outside any landmark", "320 elements · 40 pages"],
                    ].map(([title, meta]) => (
                      <li key={title} className="px-4 py-3">
                        <p className="text-sm font-medium">{title}</p>
                        <p className="mt-0.5 text-xs text-ink/60">{meta}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </PreviewPanel>
            </HoverPanel>
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal>
          <SectionLabel>Capabilities</SectionLabel>
          <AccentHeading className="mt-3">What the scanner actually does</AccentHeading>
        </Reveal>
        <FeatureGrid features={CAPABILITIES} />
      </Section>

      {/* A customer story belongs here, once a real store has run scans, fixed
          something and agreed to be named: what they found, what they changed,
          and what the next scan showed. Nothing goes here until then, not even
          an empty box, and never an invented quote. */}

      <CtaBand />
    </>
  );
}
