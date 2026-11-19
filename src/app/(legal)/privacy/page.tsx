import { CONTACT_EMAIL, LEGAL_ADDRESS, OPERATORS, SINGLE_OPERATOR } from "@/lib/site-meta";
import { LegalHeader } from "@/components/legal/LegalHeader";

export const metadata = { title: "Privacy Policy" };

const p = "mt-2 text-sm leading-relaxed text-ink/80";
const h2 = "mt-8 text-lg font-semibold";
const list = "mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/80";

export default function PrivacyPage() {
  return (
    <article>
      <LegalHeader title="Privacy Policy" />

      <p className="mt-6 text-sm leading-relaxed text-ink/80">
        This describes what we collect through Allcess (&quot;the Service&quot;), why, who
        else handles it, and what you can ask us to do with it.
      </p>

      <h2 className={h2}>Who we are</h2>
      <p className={p}>
        Allcess is operated by {OPERATORS}, who {SINGLE_OPERATOR ? "is" : "are"} responsible
        for your data under this policy (the &quot;controller&quot;).
        {LEGAL_ADDRESS && <> Postal address: {LEGAL_ADDRESS}.</>} For anything about your
        data, email {CONTACT_EMAIL}.
      </p>

      <h2 className={h2}>What we collect</h2>
      <ul className={list}>
        <li>Your email address and a hashed version of your password (we never store your password itself)</li>
        <li>The site names and URLs you add for scanning</li>
        <li>Scan results: the accessibility issues found, their severity, and the page content axe-core needed to identify them</li>
        <li>Your settings, such as scan schedules and email preferences</li>
        <li>
          If you buy a paid plan: your name, email, country, and the plan and billing status
          Paddle sends us. Paddle collects your payment details; we never see or store card
          numbers.
        </li>
      </ul>

      <h2 className={h2}>Why we use it</h2>
      <ul className={list}>
        <li>
          To provide the Service you signed up for: signing you in, running the scans you ask
          for, showing and emailing your results, and managing your plan. The legal basis is
          our contract with you.
        </li>
        <li>
          To keep the Service secure and working, such as screening new passwords against
          known breaches and preventing abuse. The legal basis is our legitimate interest in
          running a safe service.
        </li>
        <li>
          To keep records the law requires, such as for payments. The legal basis is legal
          obligation.
        </li>
      </ul>
      <p className={p}>
        We don&apos;t sell your data, and we don&apos;t use third-party analytics or
        advertising trackers.
      </p>

      <h2 className={h2}>Who else handles it</h2>
      <p className={p}>
        We share data only with the services we need to run Allcess, and only what each one
        needs:
      </p>
      <ul className={list}>
        <li>
          <strong className="font-semibold text-ink">Paddle</strong> (Paddle.com Market Ltd),
          our online reseller and merchant of record, which processes payments, invoices and
          sales tax and receives the details you give at checkout.
        </li>
        <li>
          <strong className="font-semibold text-ink">Railway</strong>, which hosts the Service
          and its database.
        </li>
        <li>
          <strong className="font-semibold text-ink">Resend</strong>, which sends our emails,
          such as email verification and password-reset links and scan results, and so
          receives your email address and the email content.
        </li>
        <li>
          <strong className="font-semibold text-ink">Have I Been Pwned</strong>, used to check
          new passwords against known breaches. Only the first five characters of a hash of
          the password are sent, which can&apos;t be used to work out the password or link it
          to you.
        </li>
        <li>
          <strong className="font-semibold text-ink">Google</strong>, whose favicon service
          supplies the small icon shown next to each site, and so receives the domain names
          of the sites you add.
        </li>
      </ul>
      <p className={p}>
        Some of these services are outside your country, including in the United States and
        the United Kingdom. Where that applies, they handle data under their own safeguards
        for international transfers.
      </p>

      <h2 className={h2}>If we emailed you about your store</h2>
      <p className={p}>
        We sometimes write to online stores and web agencies with a free accessibility report on
        their public website. For that we keep the business&apos;s name and website, the contact
        address it publishes, where we found that address, the results of the scan, and the emails
        we sent and their replies. The legal basis is our legitimate interest in telling businesses
        about a service relevant to them. Every email has a link to opt out; once you use it, or
        ask us at {CONTACT_EMAIL}, we never email you again and keep only the address itself, so it
        stays off our list. We delete the rest on request.
      </p>

      <h2 className={h2}>How scanning works</h2>
      <p className={p}>
        When you run a scan, our server loads the URL you submitted in an automated browser
        and runs axe-core against it, the same way a visitor&apos;s browser would load that
        page. This happens on our own infrastructure. We don&apos;t send the URL or the page
        content to a third-party scanning service.
      </p>

      <h2 className={h2}>Cookies</h2>
      <p className={p}>
        We use one cookie to keep you signed in. We don&apos;t use tracking or advertising
        cookies. Paddle&apos;s checkout may set its own cookies when you pay.
      </p>

      <h2 className={h2}>How long we keep it</h2>
      <p className={p}>
        We keep your account data and scan history for as long as your account is open. When
        you delete your account, from Settings or by asking us, we delete it and everything
        in it. Payment records are kept by Paddle for as long as tax and accounting law
        requires.
      </p>

      <h2 className={h2}>Your rights</h2>
      <p className={p}>
        You can ask us for a copy of your data, to correct it, to delete it, to restrict or
        object to how we use it, or to receive it in a portable format. Email{" "}
        {CONTACT_EMAIL} and we&apos;ll reply within 30 days. You can also complain to the data
        protection authority where you live.
      </p>

      <h2 className={h2}>Security</h2>
      <p className={p}>
        Passwords are hashed with bcrypt before they&apos;re stored, connections are
        encrypted, and access to the database is limited to what runs the Service. No method
        of storage or transmission is perfectly secure, but we take reasonable steps to
        protect your data and will tell you promptly if a breach affects it.
      </p>

      <h2 className={h2}>Children</h2>
      <p className={p}>
        The Service isn&apos;t directed at children, and we don&apos;t knowingly collect data
        from anyone under 16.
      </p>

      <h2 className={h2}>Changes</h2>
      <p className={p}>
        We may update this policy as the Service changes. We&apos;ll post the updated version
        here with a new date, and email you about significant changes.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>Questions about this policy, or requests about your data: {CONTACT_EMAIL}.</p>
    </article>
  );
}
