import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, ScanLine, Layers } from "lucide-react";
import { auth } from "@/lib/auth";
import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { FeatureGrid, type Feature } from "@/components/marketing/FeatureGrid";
import { ChecksGrid } from "@/components/marketing/ChecksGrid";
import { Faq, type FaqItem } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";
import { DemoVideo } from "@/components/marketing/DemoVideo";
import { CHECKS } from "@/lib/marketing/checks";
import { btnPrimaryLg, btnSecondaryLg, textLink } from "@/lib/styles";

const STEPS = [
  {
    n: "01",
    title: "Add your URL",
    body: "We check the site is reachable before saving it. There is nothing to install on your store.",
  },
  {
    n: "02",
    title: "We crawl it",
    body: "A real browser loads up to 100 pages of your site and runs axe-core against each one, the same engine inside Chrome DevTools.",
  },
  {
    n: "03",
    title: "You get a work list",
    body: "Findings grouped by what actually needs fixing, sorted by severity, written without the jargon.",
  },
];

const FEATURES: Feature[] = [
  {
    title: "It crawls, it doesn't sample",
    body: "Most free checkers look at one URL. Allcess follows your internal links and scans up to 100 pages, so problems on product and checkout pages surface too.",
    metric: "Up to 100 pages per scan",
  },
  {
    title: "Findings grouped by fix, not by page",
    body: "One bad template repeats on every page. We roll findings up by rule and show how many pages each one touches, so you can see which single change clears the most.",
    metric: "478 findings → 5 real fixes",
  },
  {
    title: "Fix guidance, not just rule names",
    body: "Each finding comes with what to change and why it matters. When we detect Shopify or WooCommerce, the guidance names the theme files you'd actually edit.",
    metric: "16 rules with written guidance",
  },
  {
    title: "A dated record you can hand over",
    body: "Every scan exports to a PDF with the date, the pages covered and what was found. Useful when someone asks what you've been doing about accessibility.",
    metric: "PDF export on every scan",
  },
  {
    title: "Re-scans on a schedule",
    body: "Sites drift. Set a site to re-scan daily, weekly, monthly or yearly and the history builds itself, so a regression shows up as a rising line.",
    metric: "Daily to yearly",
  },
  {
    title: "We scan ourselves too",
    body: "Allcess runs its own scanner against this site. It found real problems in our buttons and list markup, and we fixed them before shipping this page.",
    metric: "Scanned in both themes",
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Does a clean scan mean my store is legally compliant?",
    a: "No, and be wary of any tool that says otherwise. Automated testing catches somewhere between a third and a little over half of real accessibility problems. The rest needs a person using the site. Allcess gives you a dated record of what an automated scan found, which is evidence of effort, not a certificate of compliance.",
  },
  {
    q: "How is this different from an accessibility overlay?",
    a: "Overlays inject a script that claims to fix your site at runtime. They're widely criticised by disabled users, and the FTC fined one vendor $1M over compliance claims. Allcess changes nothing on your site. It reads your pages, tells you what's broken, and leaves the fixing to you or your developer.",
  },
  {
    q: "Do I need a developer to act on the results?",
    a: "For some of it, no. Missing alt text and unlabelled buttons are usually editable in your theme's admin. Contrast and heading structure often mean a small theme edit. Every finding says what to change, so you can hand a specific list to whoever maintains your store.",
  },
  {
    q: "Will scanning slow down or change my site?",
    a: "No. We load your pages the way any visitor's browser would and read the rendered result. Your site stays exactly as it was, and we only scan pages we can reach from your URL.",
  },
  {
    q: "What about the European Accessibility Act?",
    a: "The EAA may apply to your store depending on your size and where you sell. It covers e-commerce services in the EU, but very small businesses can be exempt. Allcess helps you find and document problems. It isn't legal advice. Whether the law applies to you depends on your size and where you sell. We are not a law firm, so check with someone who is.",
  },
];

export const metadata = {
  title: "Accessibility scanning for small stores",
  description:
    "Allcess crawls your storefront with axe-core and turns what it finds into a plain-English work list, grouped by fix, with nothing to install on your store.",
};

export default async function Home() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <>
      {/* HERO */}
      <section>
        {/* An even split rather than 3/2: the hero now carries the video, and
            16:9 in two fifths of the column is too small to be worth pressing. */}
        <div className="mx-auto grid max-w-page gap-12 px-6 py-20 lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-16 lg:px-8 lg:py-28">
          <Reveal>
            <SectionLabel>Accessibility scanning</SectionLabel>
            <AccentHeading as="h1" className="mt-5">
              All access for every store
            </AccentHeading>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink/70">
              Allcess crawls your whole storefront with axe-core, then turns what it finds
              into a work list grouped by fix. It reads your store from the outside, so
              there is nothing to install.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/signup" className={btnPrimaryLg}>
                Scan my store
              </Link>
              <Link href="/platform" className={btnSecondaryLg}>
                See how it works
              </Link>
            </div>
            {/* Why now, next to the buttons, with the directive itself a click
                away. A customer logo row can only go up once there are
                customers who have said yes to being named. */}
            <p className="mt-10 max-w-md border-l border-line-strong pl-4 text-sm leading-6 text-ink/60">
              The{" "}
              {/* Linked to the directive itself. There is no EAA badge to show,
                  and a source someone can open beats one anyway. */}
              <a
                href="https://eur-lex.europa.eu/eli/dir/2019/882/oj"
                className="underline underline-offset-2 transition-colors hover:text-rust-deep"
              >
                European Accessibility Act
              </a>{" "}
              may apply to your store, depending on your size and where you sell. Very small
              businesses can be exempt. We are not a law firm, so check with someone who is.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            {/* The video leads, because a minute of watching answers "what is
                this" faster than any still can. Source recordings live in
                /media-source; the web copy is cropped to the app column and
                has the scan's wait sped up. */}
            <HoverPanel className="overflow-hidden rounded-xl border border-line shadow-lg">
              <DemoVideo
                src="/demo.mp4"
                poster="/demo-poster.jpg"
                width={1600}
                height={1000}
                description="An animated introduction to Allcess. A store address is typed in and a scan starts. The crawler works through 40 pages while the findings count climbs to 478. Those 478 findings then gather into 5 groups, one per fix. The report lists the 5 issues by severity and opens the first one, buttons with no label, to show the fix: one edit in the header template that clears it on all 40 pages. It ends with the dated PDF report and weekly re-scans whose results fall from 478 to 31."
              />
            </HoverPanel>
          </Reveal>
        </div>
      </section>

      {/* PROBLEM / SOLUTION */}
      <Section id="difference" tinted>
        <Reveal>
          <SectionLabel>The old way</SectionLabel>
          <AccentHeading className="mt-3">
            Most accessibility tools give you a wall of findings
          </AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            A scanner reports every failing element it sees. On a storefront that means
            hundreds of entries, most of them the same template repeating. It looks like an
            enormous problem and tells you nothing about where to start.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Reveal>
            <HoverPanel className="h-full rounded-lg border border-line bg-canvas p-8">
              <p className="text-sm font-medium text-ink/60">Without Allcess</p>
              <p className="mt-6 text-5xl font-semibold tabular-nums text-ink/60">478</p>
              <p className="mt-1 text-sm text-ink/60">findings, listed page by page</p>
              <p className="mt-6 border-t border-line pt-6 text-sm leading-6 text-ink/70">
                Forty pages to open one at a time, with no way to tell that the same header
                is responsible for most of it.
              </p>
            </HoverPanel>
          </Reveal>
          <Reveal delay={0.08}>
            <HoverPanel className="h-full rounded-lg border border-rust/70 bg-surface p-8 shadow-md ring-4 ring-rust/10">
              <p className="text-sm font-medium text-rust-deep">With Allcess</p>
              <p className="mt-6 text-5xl font-semibold tabular-nums text-ink">5</p>
              <p className="mt-1 text-sm text-ink/60">issues to fix, ranked by leverage</p>
              <p className="mt-6 border-t border-line pt-6 text-sm leading-6 text-ink/70">
                The same scan, grouped by rule. Two of the five sit in your header template,
                so one edit clears them across every page.
              </p>
            </HoverPanel>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <p className="mt-5 text-sm text-ink/60">
            Real figures from a scan of a live Shopify storefront.
          </p>
        </Reveal>
      </Section>

      {/* THE REPORT, AS A SECOND VIDEO */}
      <Section id="see-it">
        <div className="grid gap-12 lg:grid-cols-[4fr_7fr] lg:items-center lg:gap-16">
        <Reveal>
          <SectionLabel>The report</SectionLabel>
          <AccentHeading className="mt-3">What you get back</AccentHeading>
          <p className="mt-5 text-lg leading-8 text-ink/70">
            Every issue, ordered by severity, with the pages each one touches and what to
            change. Here it is as the PDF you can hand to whoever maintains your store.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <div>
            <HoverPanel className="overflow-hidden rounded-xl border border-line shadow-lg">
              <DemoVideo
                src="/report.mp4"
                poster="/report-poster.jpg"
                width={1222}
                height={1116}
                description="A scroll through an exported Allcess PDF report, at double speed. It opens with a summary of 9 issues by severity and a table of the 20 pages scanned, then gives each page's findings in turn, each with its rule, severity and example elements."
              />
            </HoverPanel>
          </div>
        </Reveal>
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section id="how-it-works" tinted>
        <Reveal>
          <SectionLabel>How it works</SectionLabel>
          <AccentHeading className="mt-3">From a URL to a work list</AccentHeading>
        </Reveal>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.06} as="li" className="border-t border-line-strong pt-6">
              <p className="text-sm font-semibold tabular-nums text-rust-deep">
                Step {Number(step.n)}
              </p>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/70">{step.body}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* WHAT WE CHECK */}
      <Section id="checks">
        <Reveal>
          <SectionLabel>What we check</SectionLabel>
          <AccentHeading className="mt-3">
            {`${CHECKS.length} checks, run on every page`}
          </AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            All of them real axe-core rules. We list what we can&apos;t catch just as
            plainly.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10">
            <ChecksGrid compact />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <Link href="/checks" className={`mt-8 text-sm ${textLink}`}>
            <Layers size={16} />
            See every check, and what we can&apos;t catch
            <ArrowRight size={14} />
          </Link>
        </Reveal>
      </Section>

      {/* FEATURES */}
      <Section id="features" tinted>
        <Reveal>
          <SectionLabel>The product</SectionLabel>
          <AccentHeading className="mt-3">Six things that make it useful</AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            The parts that decide whether a scan turns into fixed pages.
          </p>
        </Reveal>
        <FeatureGrid features={FEATURES} />
      </Section>

      {/* SECURITY TEASER */}
      <Section id="security-teaser">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionLabel>Security</SectionLabel>
            <AccentHeading className="mt-3">
              We read your pages, we don&apos;t touch them
            </AccentHeading>
            <p className="mt-5 text-lg leading-8 text-ink/70">
              Allcess loads public pages the way a visitor&apos;s browser would and only
              ever reads them. Your scan history is yours, and deleting your account
              deletes it.
            </p>
            <Link href="/security" className={`mt-8 text-sm ${textLink}`}>
              <ScanLine size={16} />
              How we handle your data
              <ArrowRight size={14} />
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface text-sm shadow-sm">
              {[
                "Read-only. We never modify your site",
                "Passwords hashed with bcrypt, screened against breach corpora",
                "Changing your password signs out every other device",
                "Your data is never used to train anything",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 px-5 py-4 text-ink/80">
                  <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-ok" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* FAQ */}
      <Section id="faq" tinted>
        <Reveal>
          <SectionLabel>FAQ</SectionLabel>
          <AccentHeading className="mt-3">The questions worth asking</AccentHeading>
        </Reveal>
        <Reveal delay={0.1}>
          <Faq items={FAQ_ITEMS} />
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
