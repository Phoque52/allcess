import Link from "next/link";
import { SignupForm } from "@/components/auth/SignupForm";
import { FadeIn } from "@/components/motion/FadeIn";
import { GoogleButton, AuthDivider } from "@/components/auth/GoogleButton";
import { googleConfigured } from "@/lib/providers";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink">Sign up</h1>
          {googleConfigured() && (
            <div className="mb-6 space-y-6">
              <GoogleButton label="Sign up with Google" />
              <AuthDivider />
            </div>
          )}
          <SignupForm />
        </div>
        <p className="mt-4 text-center text-sm text-ink/70">
          Already have an account?{" "}
          <Link href="/login" className="text-rust-deep underline transition-colors hover:text-rust-deeper">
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
