import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changeSubscriptionPrice } from "@/lib/billing/paddle";
import { planForPrice } from "@/lib/billing/plans";

/**
 * Switches an existing subscription to another plan or interval. A new
 * subscriber goes through Paddle's checkout instead; this is only for
 * someone already paying, so they aren't billed twice.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { priceId?: unknown } | null;
  const priceId = typeof body?.priceId === "string" ? body.priceId : null;
  if (!planForPrice(priceId)) {
    return NextResponse.json({ error: "That isn't one of our plans." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { paddleSubscriptionId: true, subscriptionStatus: true },
  });
  if (!user?.paddleSubscriptionId || !["active", "trialing", "past_due"].includes(user.subscriptionStatus ?? "")) {
    return NextResponse.json({ error: "There's no active subscription to change." }, { status: 409 });
  }

  try {
    await changeSubscriptionPrice(user.paddleSubscriptionId, priceId!);
    // The account itself changes when Paddle's subscription.updated webhook
    // arrives, usually within seconds; the page polls /api/billing/status.
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[billing] plan change failed:", error);
    return NextResponse.json({ error: "Couldn't change the plan. Try again." }, { status: 502 });
  }
}
