import Link from "next/link";
import { SignupForm } from "@/components/auth/SignupForm";
import { FadeIn } from "@/components/motion/FadeIn";
import { GoogleButton, AuthDivider } from "@/components/auth/GoogleButton";
import { googleConfigured } from "@/lib/providers";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-[26rem] px-4 py-16">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-md sm:p-10">
          <h1 className="mb-6 text-2xl font-semibold text-ink">Sign up</h1>
          {googleConfigured() && (
            <div className="mb-6 space-y-6">
              <GoogleButton label="Sign up with Google" />
              <AuthDivider />
            </div>
          )}
          <SignupForm />
        </div>
        <p className="mt-6 text-center text-sm text-ink/70">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-rust-deep underline underline-offset-2 transition-colors hover:text-rust-deeper">
            Log in
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-ink/70">
          By signing up, you agree to our{" "}
          <Link href="/terms" className="underline transition-colors hover:text-rust-deep">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline transition-colors hover:text-rust-deep">
            Privacy Policy
          </Link>
          .
        </p>
      </FadeIn>
    </main>
  );
}
