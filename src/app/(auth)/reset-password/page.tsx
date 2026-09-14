import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { FadeIn } from "@/components/motion/FadeIn";

export const metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-sm">
          <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink">
            Choose a new password
          </h1>
          <ResetPasswordForm token={token ?? ""} />
        </div>
        <p className="mt-4 text-center text-sm text-ink/70">
          <Link href="/login" className="text-rust-deep underline transition-colors hover:text-rust-deeper">
            Back to log in
          </Link>
        </p>
      </FadeIn>
    </main>
  );
}
