import { CONTACT_EMAIL, LEGAL_JURISDICTION } from "@/lib/site-meta";
import { LegalHeader } from "@/components/legal/LegalHeader";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <article>
      <LegalHeader title="Terms of Service" />

      <p className="mt-6 text-sm leading-relaxed text-ink/80">
        These terms govern your use of Allcess (&quot;the Service&quot;). By
        creating an account, you agree to them. If you don&apos;t agree, don&apos;t use the
        Service.
      </p>

      <h2 className="mt-8 text-lg font-semibold">What the Service does</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        The Service runs automated accessibility scans against URLs you submit, using
        axe-core, and shows you the results. Automated scanning detects a portion of
        real-world accessibility issues, not all of them. The Service does not certify,
        guarantee, or imply that any site is compliant with the ADA, WCAG, or any other
        accessibility law or standard. Results are documentation of what our scan found, not
        legal advice and not a substitute for a manual audit or legal counsel.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Your account</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        You&apos;re responsible for keeping your login credentials secure and for anything
        that happens under your account. Tell us if you believe your account has been
        compromised.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Sites you submit for scanning</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        By submitting a URL, you confirm that you own that site or are otherwise authorized
        to have it scanned. Scanning a site loads its pages in an automated browser, the same
        way a visitor&apos;s browser would. Don&apos;t submit sites you don&apos;t have the
        right to test.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Acceptable use</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        Don&apos;t use the Service to attack, overload, or gain unauthorized access to any
        system. Don&apos;t use it to violate any law, or anyone else&apos;s rights. We can
        suspend or terminate accounts that misuse the Service.
      </p>

      <h2 className="mt-8 text-lg font-semibold">No warranty</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        The Service is provided &quot;as is,&quot; without warranties of any kind. We don&apos;t
        guarantee the Service will be uninterrupted, error-free, or that scan results will be
        complete or accurate for every site or page.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Limitation of liability</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        To the extent permitted by law, we aren&apos;t liable for indirect, incidental, or
        consequential damages arising from your use of the Service, including any legal
        claim, fine, or settlement related to the accessibility of a site you scanned.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Changes</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        We may update these terms as the Service changes. We&apos;ll post the updated version
        here with a new date.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Governing law</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        These terms are governed by the laws of {LEGAL_JURISDICTION}, without regard to
        conflict of law principles.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Contact</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        Questions about these terms: {CONTACT_EMAIL}.
      </p>
    </article>
  );
}
