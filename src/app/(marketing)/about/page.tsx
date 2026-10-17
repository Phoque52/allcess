import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { FeatureGrid, type Feature } from "@/components/marketing/FeatureGrid";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = {
  title: "About",
  description:
    "Who builds Allcess, what the project is trying to do, and the design system the interface is built on.",
};

const PROJECT: Feature[] = [
  {
    title: "One problem, narrowly",
    body: "Small stores get told they have an accessibility problem and handed a list of hundreds of findings. Allcess crawls the storefront, then rolls those findings up by the change that fixes them, so the list becomes work you can actually start.",
    metric: "478 findings → 5 real fixes",
  },
  {
    title: "It refuses to claim compliance",
    body: "Automated testing catches somewhere between a third and a little over half of real accessibility problems. Anything promising a compliant site from a scan is selling something. The FTC fined an overlay vendor $1M over exactly that claim.",
    metric: "Evidence of effort, not a certificate",
  },
  {
    title: "It changes nothing on your site",
    body: "No script tag, no plugin, no overlay. Pages load in headless Chrome the way a visitor's browser would, the rendered result is read, and nothing is written back. The scanner needs no credentials for your store.",
    metric: "Read only, no install",
  },
  {
    title: "Built on the standard engine",
    body: "Findings come from axe-core, the same rules engine inside Chrome DevTools and most professional audit tooling. The work Allcess adds is grouping, severity ordering, and writing the fix in language a shop owner can act on.",
    metric: "axe-core + headless Chrome",
  },
  {
    title: "The stack",
    body: "Next.js on the App Router with React Server Components, Postgres through Prisma, Auth.js for sessions, Tailwind for styling and Framer Motion for the parts that move. Puppeteer drives the crawler. Reports render to PDF server side.",
    metric: "Next.js 16 · Prisma 7 · Postgres",
  },
  {
    title: "It scans itself",
    body: "Every page of this site is run through the same scanner, in both themes. It has caught real problems here: a primary button under the contrast threshold, a list whose semantics an animation wrapper had broken, a missing landmark. All fixed before shipping.",
    metric: "Every page, both themes",
  },
];

const STYLE_NOTES: { title: string; body: string }[] = [
  {
    title: "Restraint over decoration",
    body: "Orange on near white, or on near black, and very little else. Sections are separated by surface and spacing rather than ornaments, so the findings are always the loudest thing on the screen. No illustration, no stock photography, no gradients.",
  },
  {
    title: "IBM Plex Sans",
    body: "A grotesque drawn for engineering documentation: sober, legible at small sizes, with figures that line up in tables. Served from this domain rather than a font CDN. Rule IDs are set in its sibling, Plex Mono, because they are code.",
  },
  {
    title: "The skewed bar",
    body: "The mark is a parallelogram sheared twelve degrees. It appears at two scales: the logo lockup, and the small bar in front of each section label. One shape carrying the brand, so nothing else has to.",
  },
  {
    title: "One scale for everything",
    body: "Type steps up by roughly a major third with line heights on a 4px grid. Controls are 40px tall with a 6px radius; anything that contains other things gets 8px. A button on the pricing page and a button in the scan report are the same button.",
  },
  {
    title: "Contrast is a build constraint",
    body: "Every pairing was checked against WCAG AA in both themes before it shipped. That is why there are three oranges: the brand orange for the mark, a deeper one that white button labels clear 4.5:1 on, and a text orange tuned separately for light and dark backgrounds.",
  },
  {
    title: "Motion that stays out of the way",
    body: "Sections fade in once as they scroll into view, and controls answer a click by showing what changed. Nothing tilts, glows or bounces. Under prefers-reduced-motion the decorative part is removed rather than slowed down.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>About</SectionLabel>
          <AccentHeading as="h1" className="mt-5">
            Who makes this, and how it is made
          </AccentHeading>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/70">
            Three things worth knowing: the person behind it, what the product is actually
            trying to do, and the design system holding the interface together.
          </p>
        </Reveal>
      </Section>

      {/* ── DEVELOPER ─────────────────────────────────────────────────────
          Third person and pronoun-free, which is the convention for a bio on
          a company site and the register an investor reading this page will
          expect. */}
      <Section id="developer" tinted>
        <Reveal>
          <SectionLabel>Developer</SectionLabel>
          <AccentHeading className="mt-3">The person behind it</AccentHeading>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1.6fr]">
            <div className="rounded-lg border border-line bg-surface p-8 shadow-sm">
              {/* Monogram tile. Swap it for an <img> if a photo turns up. */}
              <div
                className="flex h-20 w-20 items-center justify-center rounded-lg bg-ink text-3xl font-semibold text-cream"
                aria-hidden="true"
              >
                A
              </div>
              <p className="mt-6 text-lg font-semibold">Ayaz Ata Türkmen</p>
              <p className="text-sm text-ink/70">Founder and CEO, Allcess</p>
              <p className="text-sm text-ink/70">Istanbul, Türkiye</p>
              <p className="text-sm text-ink/70">Allcess, as in all access.</p>
              {/* The rule sits on the wrapper, not the link: on the link it
                  would only be as wide as the text. */}
              <div className="mt-6 border-t border-line pt-4">
                <a
                  href="https://ayazataturkmen.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
                >
                  ayazataturkmen.com
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
            {/* The founder's own words, translated from the Turkish he wrote
                them in. A quote rather than a bio: it says why the product
                exists, which the card beside it can't. */}
            <figure className="flex flex-col justify-center rounded-lg border border-line bg-surface p-8 shadow-sm md:p-10">
              <span aria-hidden="true" className="text-5xl font-semibold leading-none text-rust">
                &ldquo;
              </span>
              <blockquote className="mt-2 space-y-4 text-lg leading-8 text-ink">
                <p>
                  The whole point of the internet is to connect people, and to let them
                  communicate regardless of physical borders. Shutting people with
                  disabilities out of that breaks the internet&apos;s most basic rule. If
                  anyone should find the internet accessible, it is them.
                </p>
                <p>
                  Allcess exists so that small businesses, which make up so much of
                  today&apos;s internet, are accessible to them too.
                </p>
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-4 text-sm text-ink/60">
                <span className="font-medium text-ink">Ayaz Ata Türkmen</span>, founder
              </figcaption>
            </figure>
          </div>
        </Reveal>
      </Section>

      {/* ── PROJECT ─────────────────────────────────────────────────────── */}
      <Section id="project">
        <Reveal>
          <SectionLabel>Project</SectionLabel>
          <AccentHeading className="mt-3">What Allcess is trying to do</AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            The European Accessibility Act may apply to e-commerce in the EU depending on
            the size and location of the business, and very small businesses can be exempt.
            Most small stores have no way to find out where they stand that does not cost
            more than the store makes in a month. Allcess is the cheap, honest first step:
            find what is broken, say what it takes to fix, and stop short of promising
            anything a scanner cannot deliver.
          </p>
        </Reveal>
        <FeatureGrid features={PROJECT} />
      </Section>

      {/* ── STYLING ─────────────────────────────────────────────────────── */}
      <Section id="styling" tinted>
        <Reveal>
          <SectionLabel>Styling</SectionLabel>
          <AccentHeading className="mt-3">The design system</AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            Warm orange on near white, or on near black, and very little else. No
            illustration, no stock photography, no gradients doing the work that structure
            should do.
          </p>
        </Reveal>

        <Reveal>
          <div className="mt-12 grid overflow-hidden rounded-lg border border-line bg-line shadow-sm [gap:1px] md:grid-cols-2 lg:grid-cols-3">
            {STYLE_NOTES.map((note) => (
              <div key={note.title} className="bg-surface p-8">
                <h3 className="text-lg font-semibold">{note.title}</h3>
                <p className="mt-3 text-sm leading-6 text-ink/70">{note.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
