import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PasswordForm } from "@/components/account/PasswordForm";
import { EmailForm } from "@/components/account/EmailForm";
import { NotificationsForm } from "@/components/account/NotificationsForm";
import { ScanAlertSetting } from "@/components/account/ScanAlertSetting";
import { DeleteAccountSection } from "@/components/account/DeleteAccountSection";
import { LocalTime } from "@/components/LocalTime";
import { PLANS } from "@/lib/billing/plans";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      email: true,
      pendingEmail: true,
      passwordHash: true,
      emailNotifications: true,
      createdAt: true,
      plan: true,
    },
  });
  if (!user) redirect("/login");

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-ink/70">Manage your account and application settings.</p>
      </div>

      <section className="rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold">Account</h2>
        <p className="mt-1 text-sm text-ink/70">
          Your name and picture live in{" "}
          <Link
            href="/profile"
            className="font-medium text-rust-deep underline underline-offset-2 transition-colors hover:text-rust-deeper"
          >
            your profile
          </Link>
          .
        </p>
        <div className="mt-6 border-t border-line pt-6">
          <h3 className="text-sm font-semibold text-ink">Email address</h3>
          <div className="mt-3">
            <EmailForm
              currentEmail={user.email}
              pendingEmail={user.pendingEmail}
              hasPassword={Boolean(user.passwordHash)}
            />
          </div>
        </div>
        {user.passwordHash && (
          <div className="mt-6 border-t border-line pt-6">
            <h3 className="text-sm font-semibold text-ink">Change password</h3>
            <div className="mt-3">
              <PasswordForm />
            </div>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold">Plan and billing</h2>
        <p className="mt-1 text-sm text-ink/70">
          You&apos;re on the {PLANS[user.plan].name} plan.{" "}
          <Link
            href="/settings/billing"
            className="font-medium text-rust-deep underline underline-offset-2 transition-colors hover:text-rust-deeper"
          >
            Manage your plan
          </Link>
          .
        </p>
      </section>

      <section className="rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <div className="mt-4">
          <NotificationsForm emailNotifications={user.emailNotifications} />
          <ScanAlertSetting />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold">Security</h2>
        <p className="mt-1 text-sm text-ink/70">
          Account created <LocalTime date={user.createdAt} format="date" />. You&apos;re signed in with an
          email and password, there's no other device or session to manage yet.
        </p>
      </section>

      <section className="rounded-lg border border-danger/30 bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-sev-critical">Danger zone</h2>
        <div className="mt-4">
          <DeleteAccountSection />
        </div>
      </section>
    </div>
  );
}
