import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ScanLine, Layers } from "lucide-react";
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
import { btnPrimaryClip } from "@/lib/styles";

const STEPS = [
  {
    n: "01",
    title: "Add your URL",
    body: "We check the site is reachable before saving it. No plugin, no script tag, nothing to install on your store.",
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
    a: "No. We load your pages the way any visitor's browser would and read the rendered result. Nothing is written, injected or left behind, and we only scan pages we can reach from your URL.",
  },
  {
    q: "What about the European Accessibility Act?",
    a: "The EAA may apply to your store depending on your size and where you sell. It covers e-commerce services in the EU, but very small businesses can be exempt. Allcess helps you find and document problems. It isn't legal advice. Whether the law applies to you depends on your size and where you sell. We are not a law firm, so check with someone who is.",
  },
];

export const metadata = {
  title: "Accessibility scanning for small stores",
  description:
    "Allcess crawls your storefront with axe-core and turns what it finds into a plain-English work list, grouped by fix. No plugin, no overlay, no compliance claims.",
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
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
          <Reveal>
            <SectionLabel>Accessibility scanning</SectionLabel>
            <AccentHeading as="h1" className="mt-4">
              Find what&apos;s broken on your store
            </AccentHeading>
            <p className="mt-5 text-lg text-ink/80">
              Allcess crawls your whole storefront with axe-core, then turns what it finds
              into a work list grouped by fix. No plugin, no overlay, no compliance theatre.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                style={{ clipPath: btnPrimaryClip }}
                className="bg-rust px-6 py-3 text-[19px] font-bold leading-tight text-white shadow-[0_0_0_rgba(255,90,31,0)] transition-all duration-150 hover:bg-rust-dark hover:shadow-[0_0_20px_-3px_rgba(255,90,31,0.65)] active:scale-[0.97]"
              >
                Scan my store
              </Link>
              <Link
                href="/platform"
                className="inline-flex items-center gap-1.5 border border-ink/20 px-6 py-3 font-medium text-ink transition-all duration-150 hover:border-ink hover:bg-ink hover:text-cream active:scale-[0.97]"
              >
                See how it works
                <ArrowRight size={16} />
              </Link>
            </div>
            {/* Why now, next to the buttons, with the directive itself a click
                away. A customer logo row can only go up once there are
                customers who have said yes to being named. */}
            <p className="mt-8 max-w-md border-l-2 border-rust pl-3 text-xs leading-relaxed text-ink/60">
              The{" "}
              {/* Linked to the directive itself. There is no EAA badge to show,
                  and a source someone can open beats one anyway. */}
              <a
                href="https://eur-lex.europa.eu/eli/dir/2019/882/oj"
                className="underline underline-offset-2 transition-colors hover:text-rust-deep"
              >
                European Accessibility Act
              </a>{" "}
              may apply to your store depending on your size and where you sell. Very small
              businesses can be exempt. Whether the law applies to you depends on your size
              and where you sell. We are not a law firm, so check with someone who is.
            </p>
          </Reveal>

          <Reveal delay={0.15} from="right">
            {/* The video leads, because a minute of watching answers "what is
                this" faster than any still can. Source recordings live in
                /media-source; the web copy is cropped to the app column and
                has the scan's wait sped up. */}
            <HoverPanel>
              <DemoVideo
                src="/demo.mp4"
                poster="/demo-poster.jpg"
                width={1440}
                height={1114}
                description="A walkthrough of Allcess. A site is added and a scan is started; the crawler works through 20 pages, sped up; the report then opens showing 9 issues to fix across 742 affected elements, ordered by severity, and one issue is expanded to show example elements and the pages it affects."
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
          <p className="mt-4 max-w-2xl text-ink/80">
            A scanner reports every failing element it sees. On a storefront that means
            hundreds of entries, most of them the same template repeating. It looks like an
            enormous problem and tells you nothing about where to start.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Reveal from="left">
            <HoverPanel className="h-full rounded-lg border border-line bg-surface p-6 shadow-sm">
              <p className="font-mono text-xs uppercase tracking-wide text-ink/60">
                Without Allcess
              </p>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-ink/70">478</p>
              <p className="text-sm text-ink/60">findings, listed page by page</p>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">
                Forty pages to open one at a time, with no way to tell that the same header
                is responsible for most of it.
              </p>
            </HoverPanel>
          </Reveal>
          <Reveal from="right" delay={0.1}>
            <HoverPanel
              glow
              className="h-full rounded-lg border-2 border-rust bg-surface p-6 shadow-sm"
            >
              <p className="font-mono text-xs uppercase tracking-wide text-rust-deep">
                With Allcess
              </p>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-rust-deep">5</p>
              <p className="text-sm text-ink/60">issues to fix, ranked by leverage</p>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">
                The same scan, grouped by rule. Two of the five sit in your header template,
                so one edit clears them across every page.
              </p>
            </HoverPanel>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          {/* /70, not the usual /60. This section is tinted, and ink at 60%
              over `clay/40` lands at 4.48:1, which our own scanner fails. */}
          <p className="mt-4 text-xs text-ink/70">
            Real figures from a scan of a live Shopify storefront.
          </p>
        </Reveal>
      </Section>

      {/* THE REPORT, AS A SECOND VIDEO */}
      <Section id="see-it" width="narrow">
        <Reveal>
          <SectionLabel>The report</SectionLabel>
          <AccentHeading className="mt-3">What you get back</AccentHeading>
          <p className="mt-4 text-ink/80">
            Every issue, ordered by severity, with the pages each one touches and what to
            change. Here it is as the PDF you can hand to whoever maintains your store.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-8">
            <HoverPanel>
              <DemoVideo
                src="/report.mp4"
                poster="/report-poster.jpg"
                width={1440}
                height={1214}
                description="A scroll through an exported Allcess PDF report, at double speed. It opens with a summary of 9 issues by severity and a table of the 20 pages scanned, then gives each page's findings in turn, each with its rule, severity and example elements."
              />
            </HoverPanel>
          </div>
        </Reveal>
      </Section>

      {/* HOW IT WORKS */}
      <Section id="how-it-works" tinted>
        <Reveal>
          <SectionLabel>How it works</SectionLabel>
          <AccentHeading className="mt-3">From a URL to a work list</AccentHeading>
        </Reveal>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.1} from="up" as="li">
              <p className="font-mono text-sm text-rust-deep">/{step.n}</p>
              <h3 className="mt-2 font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.body}</p>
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
          <p className="mt-4 max-w-2xl text-ink/80">
            All of them real axe-core rules. We list what we can&apos;t catch just as
            plainly.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-8">
            <ChecksGrid compact />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <Link
            href="/checks"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
          >
            <Layers size={15} />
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
          <p className="mt-4 max-w-2xl text-ink/80">
            Not a demo. The parts that decide whether a scan turns into fixed pages.
          </p>
        </Reveal>
        <FeatureGrid features={FEATURES} />
      </Section>

      {/* SECURITY TEASER */}
      <Section id="security-teaser">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <Reveal from="left">
            <SectionLabel>Security</SectionLabel>
            <AccentHeading className="mt-3">
              We read your pages, we don&apos;t touch them
            </AccentHeading>
            <p className="mt-4 text-ink/80">
              Allcess loads public pages the way a visitor&apos;s browser would. No script
              on your site, no write access, nothing left behind. Your scan history is
              yours, and deleting your account deletes it.
            </p>
            <Link
              href="/security"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-rust-deep transition-colors hover:text-rust-deeper"
            >
              <ScanLine size={15} />
              How we handle your data
              <ArrowRight size={14} />
            </Link>
          </Reveal>
          <Reveal from="right" delay={0.1}>
            <ul className="grid gap-2 text-sm">
              {[
                "Read-only. We never modify your site",
                "Passwords hashed with bcrypt, screened against breach corpora",
                "Changing your password signs out every other device",
                "Your data is never used to train anything",
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-line bg-surface px-4 py-3 text-ink/80"
                >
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
