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
    <main className="mx-auto w-full max-w-[26rem] px-4 py-16">
      <FadeIn>
        <div className="rounded-lg border border-line bg-surface p-8 shadow-md sm:p-10">
          <h1 className="mb-6 text-2xl font-semibold text-ink">
            Choose a new password
          </h1>
          <ResetPasswordForm token={token ?? ""} />
        </div>
        <p className="mt-6 text-center text-sm text-ink/70">
          <Link href="/login" className="font-medium text-rust-deep underline underline-offset-2 transition-colors hover:text-rust-deeper">
            Back to log in
          </Link>
        </p>
      </FadeIn>
    </main>
  );
}
