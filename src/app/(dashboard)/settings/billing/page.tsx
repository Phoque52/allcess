import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BillingPanel } from "@/components/billing/BillingPanel";
import { earlyAccessFor } from "@/lib/billing/plans";
import { paddleEnvironment } from "@/lib/billing/paddle";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      plan: true,
      billingInterval: true,
      subscriptionStatus: true,
      currentPeriodEnd: true,
      cancelAtPeriodEnd: true,
      paddleCustomerId: true,
      subscriptionEventAt: true,
      createdAt: true,
    },
  });
  if (!user) redirect("/login");
  const earlyAccess = earlyAccessFor(user);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Settings
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">Billing</h1>
        <p className="mt-2 text-sm text-ink/70">Your plan, payments and invoices.</p>
      </div>

      <BillingPanel
        userId={user.id}
        email={user.email}
        plan={user.plan}
        interval={user.billingInterval}
        status={user.subscriptionStatus}
        currentPeriodEnd={user.currentPeriodEnd?.toISOString() ?? null}
        cancelAtPeriodEnd={user.cancelAtPeriodEnd}
        hasCustomer={Boolean(user.paddleCustomerId)}
        lastEventAt={user.subscriptionEventAt?.toISOString() ?? null}
        earlyAccess={earlyAccess.active}
        earlyAccessEndsAt={earlyAccess.endsAt?.toISOString() ?? null}
        paddleToken={process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim() || null}
        paddleEnvironment={paddleEnvironment()}
      />
    </div>
  );
}
