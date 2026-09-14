import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";
import { CONTACT_EMAIL } from "@/lib/site-meta";

export const metadata = {
  title: "Security",
  description:
    "How Allcess handles your account, your scan data, and the sites it scans. Read-only scanning, hashed passwords, breach screening, and no model training.",
};

const PRACTICES: { title: string; body: string; detail: string }[] = [
  {
    title: "Scanning is read-only",
    body: "We load your public pages the way a visitor's browser would and read the rendered result. We never write to your site, inject a script, or hold credentials for it.",
    detail: "No write access",
  },
  {
    title: "Passwords are hashed, then screened",
    body: "Stored with bcrypt at cost 12, never in readable form. New passwords are checked against known breach corpora using a k-anonymity lookup, so the password itself never leaves our server.",
    detail: "bcrypt cost 12 + breach screening",
  },
  {
    title: "Changing your password ends other sessions",
    body: "Every session carries a version stamp. Changing your password or confirming a new email address increments it, which invalidates every token issued before that moment.",
    detail: "Real session invalidation",
  },
  {
    title: "Email changes are verified",
    body: "A new address is held aside until a single-use link sent to it is opened, and your current address is told the change was requested. Only a hash of each link is stored.",
    detail: "Single-use, 1 hour expiry",
  },
  {
    title: "Your data is not training data",
    body: "Scan results are yours. We don't sell them, share them, or use them to train models. Deleting your account deletes your sites, scans and findings with it.",
    detail: "No model training",
  },
  {
    title: "We scan ourselves",
    body: "Allcess runs its own scanner against this site. It found genuine problems, including a primary button below the contrast threshold, and those were fixed before this page shipped.",
    detail: "0 findings on our own pages",
  },
];

export default function SecurityPage() {
  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>Security</SectionLabel>
          <AccentHeading as="h1" className="mt-4">
            What we do with your data, in plain terms
          </AccentHeading>
        </Reveal>
      </Section>

      <Section>
        <div className="grid gap-4 md:grid-cols-2">
          {PRACTICES.map((practice, i) => (
            <Reveal key={practice.title} delay={i * 0.06} from={i % 2 === 0 ? "left" : "right"}>
              <HoverPanel className="h-full rounded-lg border border-line bg-surface p-6 shadow-sm">
                <h2 className="font-semibold">{practice.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{practice.body}</p>
                <p className="mt-4 border-t border-line pt-3 font-mono text-xs uppercase tracking-wide text-rust-deep">
                  {practice.detail}
                </p>
              </HoverPanel>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Being explicit about what we don't have is more useful to a buyer than
          silence, and it's the part a serious customer will ask about anyway. */}
      <Section tinted width="narrow">
        <Reveal>
          <SectionLabel>Not yet</SectionLabel>
          <AccentHeading className="mt-3">What we don&apos;t have</AccentHeading>
          <p className="mt-4 text-ink/80">
            Larger vendors list certifications here. We don&apos;t have them yet, and
            implying otherwise would be exactly the behaviour this product exists to
            contrast with.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-ink/70">
            {[
              "No SOC 2 report. We're too early to have been audited.",
              "No single sign-on or SAML yet.",
              "No configurable data region. Data lives where the app is hosted.",
              "No published uptime SLA.",
            ].map((item) => (
              <li key={item} className="rounded-md border border-line bg-surface px-4 py-3">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/70">
            If any of these are blockers for you, say so at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-rust-deep underline transition-colors hover:text-rust-deeper"
            >
              {CONTACT_EMAIL}
            </a>
            . Knowing which ones actually cost us customers is the fastest way for them to
            get built.
          </p>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
