import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileMenu } from "@/components/account/ProfileMenu";
import { ScanAlertWatcher } from "@/components/scans/ScanAlertWatcher";
import { EmailVerificationNotice } from "@/components/account/EmailVerificationNotice";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, image: true, emailVerified: true },
  });
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold tracking-tight text-ink transition-colors hover:text-rust-deep"
          >
            <span className="inline-block h-4 w-2 -skew-x-[12deg] bg-rust" aria-hidden="true" />
            Allcess
          </Link>
          <ProfileMenu name={user.name} email={user.email} image={user.image} />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Suspense because the notice reads the query string, which the
            confirmation link comes back with. */}
        <Suspense fallback={null}>
          <EmailVerificationNotice email={user.email} verified={Boolean(user.emailVerified)} />
        </Suspense>
        {children}
        <ScanAlertWatcher />
      </main>
    </div>
  );
}
