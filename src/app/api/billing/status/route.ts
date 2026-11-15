import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** The account's billing fields, polled by the billing page while it waits for a webhook. */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      plan: true,
      billingInterval: true,
      subscriptionStatus: true,
      cancelAtPeriodEnd: true,
      subscriptionEventAt: true,
    },
  });
  return NextResponse.json(user, { headers: { "Cache-Control": "no-store" } });
}
