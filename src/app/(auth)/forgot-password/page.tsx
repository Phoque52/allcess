import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { FadeIn } from "@/components/motion/FadeIn";

export const metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Reset your password</h1>
          <p className="mb-6 mt-1 text-sm text-ink/70">
            We&apos;ll email you a link to set a new one.
          </p>
          <ForgotPasswordForm />
        </div>
        <p className="mt-4 text-center text-sm text-ink/70">
          Remembered it?{" "}
          <Link href="/login" className="text-rust-deep underline transition-colors hover:text-rust-deeper">
            Log in
          </Link>
        </p>
      </FadeIn>
    </main>
  );
}
