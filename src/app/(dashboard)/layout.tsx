import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/outreach/config";
import { Logo } from "@/components/Logo";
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
      <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-app items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="rounded-md">
            <Logo />
          </Link>
          <ProfileMenu
            name={user.name}
            email={user.email}
            image={user.image}
            isAdmin={Boolean(user.emailVerified) && isAdminEmail(user.email)}
          />
        </div>
      </header>
      <main className="mx-auto max-w-app px-4 py-10 sm:px-6 lg:px-8">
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
