import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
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
    title: "DORFic, loosely",
    body: "Daylight, orange, red, futurism, graphic. A subset of the Frutiger Aero family: warm, high contrast, confident about edges. It gives the product an opinion without needing illustration or stock photography, neither of which a scanner has any business showing you.",
  },
  {
    title: "Titillium Web",
    body: "A humanist sans with squared terminals and slightly clipped corners. It reads as technical without going full monospace, which suits a tool that reports findings. Weights 400 through 900 are loaded; the headings sit at 600.",
  },
  {
    title: "The skewed bar",
    body: "The mark is a parallelogram sheared twelve degrees. It repeats at three scales: the logo lockup, the small bar in front of every section label, and the clipped top-left corner cut out of the primary buttons. One shape doing the work a whole icon set usually does.",
  },
  {
    title: "The orange full stop",
    body: "Every section heading ends in a period set in the brand orange. It is a small thing and it is most of why the type feels deliberate rather than default. It carries aria-hidden so a screen reader never announces a stray full stop.",
  },
  {
    title: "Contrast is a build constraint",
    body: "Every pairing was checked against WCAG AA for both themes before it shipped. That is why there are two oranges: a dark one for text on light backgrounds, a light one for text on dark. The brand orange itself never carries small text.",
  },
  {
    title: "Motion that stays out of the way",
    body: "Sections reveal on scroll, panels lift on hover, the progress bar tracks the page. All of it is short and none of it blocks reading. Anything decorative is hidden under prefers-reduced-motion rather than merely slowed down.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>About</SectionLabel>
          <AccentHeading as="h1" className="mt-4">
            Who makes this, and how it is made
          </AccentHeading>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">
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
          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_1.6fr]">
            <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
              {/* Monogram in the button's clipped-corner shape rather than a
                  circle, so it reads as part of the same system as the mark.
                  Swap the whole tile for an <img> if a photo turns up. */}
              <div
                style={{ clipPath: "polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px)" }}
                className="flex h-24 w-24 items-center justify-center bg-rust text-4xl font-bold text-on-rust"
                aria-hidden="true"
              >
                A
              </div>
              <p className="mt-5 text-lg font-semibold">Ayaz Ata Türkmen</p>
              <p className="text-sm text-ink/70">Founder and CEO, Allcess</p>
              <p className="text-sm text-ink/70">Istanbul, Türkiye</p>
              <p className="text-sm text-ink/70">Allcess, as in all access.</p>
              {/* The rule sits on the wrapper, not the link: on the link it
                  would only be as wide as the text. */}
              <div className="mt-4 border-t border-line pt-3">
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
            <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
              <p className="text-sm leading-relaxed text-ink/80">
                Ayaz Ata Türkmen is a web developer based in Istanbul, building and
                releasing production websites since 2019, currently alongside continuing
                education.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">
                Allcess is the current focus. The crawler, the reporting pipeline and this
                site are designed and maintained solo, and that scope is deliberate: a
                product is easier to stand behind when it claims only what it can be shown
                to do. It is also why this site documents what automated scanning misses
                rather than quietly leaving that out.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">
                Interests outside of work include music and ice hockey.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ── PROJECT ─────────────────────────────────────────────────────── */}
      <Section id="project">
        <Reveal>
          <SectionLabel>Project</SectionLabel>
          <AccentHeading className="mt-3">What Allcess is trying to do</AccentHeading>
          <p className="mt-4 max-w-2xl text-ink/80">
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
          <p className="mt-4 max-w-2xl text-ink/80">
            Warm orange on near white, or on near black, and very little else. No
            illustration, no stock photography, no gradients doing the work that structure
            should do.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {STYLE_NOTES.map((note, i) => (
            <Reveal key={note.title} delay={i * 0.06} from={i % 2 === 0 ? "left" : "right"}>
              <HoverPanel className="h-full rounded-lg border border-line bg-surface p-6 shadow-sm">
                <h3 className="font-semibold">{note.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{note.body}</p>
              </HoverPanel>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
