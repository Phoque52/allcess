import { AlertTriangle } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { ChecksGrid } from "@/components/marketing/ChecksGrid";
import { CtaBand } from "@/components/marketing/CtaBand";
import { CHECKS, CANNOT_CHECK, GUIDED_RULE_COUNT } from "@/lib/marketing/checks";

export const metadata = {
  title: "What we check",
  description:
    "Every accessibility check Allcess runs, and an equally plain list of what an automated scan cannot determine.",
};

export default function ChecksPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>What we check</SectionLabel>
          <AccentHeading as="h1" className="mt-5">
            {`${CHECKS.length} checks, and the limits of all of them`}
          </AccentHeading>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/70">
            Every item below is a real axe-core rule that a scan reports on. {GUIDED_RULE_COUNT}{" "}
            of them come with written fix guidance that names what to change.
          </p>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <ChecksGrid />
        </Reveal>
      </Section>

      {/* The honest half of the page. Kept as prominent as the capability list
          on purpose: overstating automated coverage is the single most common
          way tools in this category mislead people. */}
      <Section tinted>
        <Reveal>
          <SectionLabel>The limits</SectionLabel>
          <AccentHeading className="mt-3">What a scan cannot tell you</AccentHeading>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            Independent research puts automated tools at catching somewhere between a third
            and a little over half of real accessibility problems. These are the kinds of
            things that need a person.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {CANNOT_CHECK.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-md border border-line bg-surface px-4 py-3 text-sm text-ink/80"
              >
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-sev-moderate" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-6 max-w-2xl text-sm text-ink/70">
            This is why Allcess never reports a &ldquo;compliance score&rdquo;. A scan is
            evidence of what an automated tool found on a given date, and that&apos;s a
            genuinely useful thing to have. It is not a certificate, and anyone selling you
            one is overselling.
          </p>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
