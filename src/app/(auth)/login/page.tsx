import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { LoginNotice } from "@/components/auth/LoginNotice";
import { FadeIn } from "@/components/motion/FadeIn";
import { GoogleButton, AuthDivider } from "@/components/auth/GoogleButton";
import { googleConfigured } from "@/lib/providers";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-[26rem] px-4 py-16">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-md sm:p-10">
          {/* Reads searchParams, so it needs its own suspense boundary to
              avoid opting the whole route into client-side rendering. */}
          <Suspense fallback={null}>
            <LoginNotice />
          </Suspense>
          <h1 className="mb-6 text-2xl font-semibold text-ink">Log in</h1>
          {googleConfigured() && (
            <div className="mb-6 space-y-6">
              <GoogleButton label="Log in with Google" />
              <AuthDivider />
            </div>
          )}
          <LoginForm />
          <p className="mt-4 text-center text-sm">
            <Link
              href="/forgot-password"
              className="font-medium text-ink/60 transition-colors hover:text-ink"
            >
              Forgot your password?
            </Link>
          </p>
        </div>
        <p className="mt-6 text-center text-sm text-ink/70">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-rust-deep underline underline-offset-2 transition-colors hover:text-rust-deeper">
            Sign up
          </Link>
        </p>
      </FadeIn>
    </main>
  );
}
