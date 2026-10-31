import Link from "next/link";
import { CONTACT_EMAIL, LEGAL_NAME, REFUND_DAYS } from "@/lib/site-meta";
import { LegalHeader } from "@/components/legal/LegalHeader";

export const metadata = { title: "Refund Policy" };

const p = "mt-2 text-sm leading-relaxed text-ink/80";
const h2 = "mt-8 text-lg font-semibold";
const link = "underline underline-offset-2 hover:text-ink";

export default function RefundsPage() {
  return (
    <article>
      <LegalHeader title="Refund Policy" />

      <p className="mt-6 text-sm leading-relaxed text-ink/80">
        If Allcess isn&apos;t right for you, you can have your money back. This policy covers
        every paid plan sold by {LEGAL_NAME} under the Allcess name.
      </p>

      <h2 className={h2}>{REFUND_DAYS}-day full refund</h2>
      <p className={p}>
        You can ask for a full refund of any payment within {REFUND_DAYS} days of being
        charged. That applies to your first payment and to every renewal, monthly or yearly.
        You don&apos;t need to give a reason, and we won&apos;t ask you to justify it.
      </p>

      <h2 className={h2}>How to ask for a refund</h2>
      <p className={p}>
        Our orders are handled by Paddle, our online reseller and merchant of record, so
        refunds are paid by Paddle. Either:
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/80">
        <li>
          find your order at{" "}
          <a href="https://paddle.net" rel="noopener" className={link}>
            paddle.net
          </a>{" "}
          using the email address you paid with and request a refund there, or
        </li>
        <li>email us at {CONTACT_EMAIL} and we&apos;ll arrange it for you.</li>
      </ul>
      <p className={p}>
        Refunds go back to the payment method you used. Paddle usually processes them within
        a few days, and your bank may take a few more to show the money in your account.
      </p>

      <h2 className={h2}>What happens to your account</h2>
      <p className={p}>
        When a payment is refunded, the plan it paid for ends and your account moves to the
        Free plan. Your sites and scan history stay where they are, within the Free
        plan&apos;s limits.
      </p>

      <h2 className={h2}>Cancelling</h2>
      <p className={p}>
        You can cancel a paid plan at any time from Settings. Cancelling stops future
        renewals; you keep the paid plan until the end of the period you&apos;ve already paid
        for, and then move to the Free plan. If you cancel within {REFUND_DAYS} days of a
        payment, you can also ask for that payment back as described above.
      </p>

      <h2 className={h2}>Your legal rights</h2>
      <p className={p}>
        This policy is in addition to any rights you have under the consumer law where you
        live, and nothing in it takes those rights away.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Questions about a payment or a refund: {CONTACT_EMAIL}. See also our{" "}
        <Link href="/terms" className={link}>
          Terms of Service
        </Link>
        .
      </p>
    </article>
  );
}
