import { CONTACT_EMAIL } from "@/lib/site-meta";
import { LegalHeader } from "@/components/legal/LegalHeader";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article>
      <LegalHeader title="Privacy Policy" />

      <p className="mt-6 text-sm leading-relaxed text-ink/80">
        This describes what we collect through Allcess (&quot;the
        Service&quot;) and what we do with it.
      </p>

      <h2 className="mt-8 text-lg font-semibold">What we collect</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/80">
        <li>Your email address and a hashed version of your password (we never store your password itself)</li>
        <li>The site names and URLs you add for scanning</li>
        <li>Scan results: the accessibility issues found, their severity, and the page content axe-core needed to identify them</li>
      </ul>

      <h2 className="mt-8 text-lg font-semibold">How we use it</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        We use this data to run the Service: authenticating you, running the scans you
        request, and showing you the results and your scan history. We don&apos;t sell your
        data, and we don&apos;t use any third-party analytics or advertising trackers on the
        Service today.
      </p>

      <h2 className="mt-8 text-lg font-semibold">How scanning works</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        When you run a scan, our server loads the URL you submitted in an automated browser
        and runs axe-core against it, the same way a visitor&apos;s browser would load that
        page. This happens on our own infrastructure. We don&apos;t send the URL or the page
        content to a third-party scanning service.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Cookies</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        We use one cookie to keep you signed in. We don&apos;t use tracking or advertising
        cookies.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Data retention and deletion</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        We keep your account data and scan history for as long as your account is active. To
        request deletion of your account and its data, contact us at {CONTACT_EMAIL}.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Security</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        Passwords are hashed with bcrypt before they&apos;re stored. No method of storage or
        transmission is perfectly secure, but we take reasonable steps to protect your data.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Children</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        The Service isn&apos;t directed at children, and we don&apos;t knowingly collect data
        from anyone under 16.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Changes</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        We may update this policy as the Service changes. We&apos;ll post the updated version
        here with a new date.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Contact</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        Questions about this policy, or requests about your data: {CONTACT_EMAIL}.
      </p>
    </article>
  );
}
