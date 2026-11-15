import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPortalSession } from "@/lib/billing/paddle";

/** A fresh link to Paddle's customer portal: card details, invoices, cancelling. */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { paddleCustomerId: true, paddleSubscriptionId: true },
  });
  if (!user?.paddleCustomerId) {
    return NextResponse.json({ error: "There's no subscription on this account yet." }, { status: 404 });
  }

  try {
    const url = await createPortalSession(user.paddleCustomerId, user.paddleSubscriptionId);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[billing] portal session failed:", error);
    return NextResponse.json({ error: "Couldn't open the billing portal. Try again." }, { status: 502 });
  }
}
