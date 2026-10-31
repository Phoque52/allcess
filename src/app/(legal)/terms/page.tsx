import Link from "next/link";
import {
  CONTACT_EMAIL,
  LEGAL_JURISDICTION,
  LEGAL_NAME,
  REFUND_DAYS,
} from "@/lib/site-meta";
import { LegalHeader } from "@/components/legal/LegalHeader";

export const metadata = { title: "Terms of Service" };

const p = "mt-2 text-sm leading-relaxed text-ink/80";
const h2 = "mt-8 text-lg font-semibold";
const link = "underline underline-offset-2 hover:text-ink";

export default function TermsPage() {
  return (
    <article>
      <LegalHeader title="Terms of Service" />

      <p className="mt-6 text-sm leading-relaxed text-ink/80">
        These terms govern your use of Allcess (&quot;the Service&quot;), which is operated by{" "}
        {LEGAL_NAME}, an individual based in {LEGAL_JURISDICTION} (&quot;we&quot;,
        &quot;us&quot;). By creating an account or continuing to use the Service, you agree to
        them. If you don&apos;t agree, don&apos;t use the Service.
      </p>

      <h2 className={h2}>What the Service does</h2>
      <p className={p}>
        The Service runs automated accessibility scans against URLs you submit, using
        axe-core, and shows you the results. Automated scanning detects a portion of
        real-world accessibility issues, not all of them. The Service does not certify,
        guarantee, or imply that any site is compliant with the ADA, WCAG, the European
        Accessibility Act, or any other accessibility law or standard. Results are
        documentation of what our scan found, not legal advice and not a substitute for a
        manual audit or legal counsel.
      </p>

      <h2 className={h2}>Your account</h2>
      <p className={p}>
        You&apos;re responsible for keeping your login credentials secure and for anything
        that happens under your account. Tell us if you believe your account has been
        compromised.
      </p>

      <h2 className={h2}>Plans, payments and subscriptions</h2>
      <p className={p}>
        The Service has a Free plan and paid plans, described on the{" "}
        <Link href="/pricing" className={link}>
          pricing page
        </Link>
        . Our order process is conducted by our online reseller Paddle.com. Paddle.com is the
        Merchant of Record for all our orders. Paddle handles payment, invoicing and sales
        tax, and your purchase is also subject to{" "}
        <a href="https://www.paddle.com/legal/checkout-buyer-terms" rel="noopener" className={link}>
          Paddle&apos;s buyer terms
        </a>
        .
      </p>
      <p className={p}>
        Paid plans are subscriptions billed monthly or yearly in advance, and renew
        automatically at the end of each period until you cancel. Prices are shown before VAT
        or sales tax, which Paddle adds at checkout where it applies. If we change the price
        of a plan, we&apos;ll tell you by email at least 30 days before the new price applies
        to you, and you can cancel before then.
      </p>
      <p className={p}>
        You can cancel at any time from Settings. You keep your paid plan until the end of
        the period you&apos;ve paid for, and then move to the Free plan. Any payment can be
        refunded in full within {REFUND_DAYS} days, as set out in our{" "}
        <Link href="/refunds" className={link}>
          Refund Policy
        </Link>
        .
      </p>

      <h2 className={h2}>Early access</h2>
      <p className={p}>
        Accounts created before paid plans open get every feature for free during early
        access. When paid plans open, we&apos;ll email you at least one month ahead. Your
        account then moves to the Free plan, and nothing is charged unless you choose a paid
        plan yourself.
      </p>

      <h2 className={h2}>Sites you submit for scanning</h2>
      <p className={p}>
        By submitting a URL, you confirm that you own that site or are otherwise authorized
        to have it scanned. Scanning a site loads its pages in an automated browser, the same
        way a visitor&apos;s browser would. Don&apos;t submit sites you don&apos;t have the
        right to test.
      </p>

      <h2 className={h2}>Acceptable use</h2>
      <p className={p}>
        Don&apos;t use the Service to attack, overload, or gain unauthorized access to any
        system. Don&apos;t try to get around plan limits, resell the Service, or use it to
        violate any law or anyone else&apos;s rights.
      </p>

      <h2 className={h2}>Intellectual property</h2>
      <p className={p}>
        The Service, including its software, design, text and the guidance it gives, belongs
        to us. You may use it for as long as you have an account, under these terms. Your
        sites, and the reports generated about them, are yours to use however you like,
        including sharing the PDF reports with anyone.
      </p>

      <h2 className={h2}>Suspension and termination</h2>
      <p className={p}>
        We can suspend or close an account that breaks these terms or misuses the Service.
        Where we can, we&apos;ll tell you first and give you a chance to fix the problem. You
        can close your account at any time from Settings, which deletes it and everything in
        it. If we close the Service altogether, we&apos;ll give you at least 30 days&apos;
        notice and refund any payment for time you won&apos;t be able to use.
      </p>

      <h2 className={h2}>No warranty</h2>
      <p className={p}>
        The Service is provided &quot;as is,&quot; without warranties of any kind. We don&apos;t
        guarantee the Service will be uninterrupted, error-free, or that scan results will be
        complete or accurate for every site or page.
      </p>

      <h2 className={h2}>Limitation of liability</h2>
      <p className={p}>
        To the extent permitted by law, we aren&apos;t liable for indirect, incidental, or
        consequential damages arising from your use of the Service, including any legal
        claim, fine, or settlement related to the accessibility of a site you scanned.
        Nothing in these terms limits rights you have under consumer law that can&apos;t be
        limited.
      </p>

      <h2 className={h2}>Changes</h2>
      <p className={p}>
        We may update these terms as the Service changes. We&apos;ll post the updated version
        here with a new date, and email you about changes that matter to paying customers
        before they take effect.
      </p>

      <h2 className={h2}>Governing law</h2>
      <p className={p}>
        These terms are governed by the laws of {LEGAL_JURISDICTION}, without regard to
        conflict of law principles.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>Questions about these terms: {CONTACT_EMAIL}.</p>
    </article>
  );
}
