import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resumeSubscription } from "@/lib/billing/paddle";

/** Keeps a subscription that was set to end at the close of this period. */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { paddleSubscriptionId: true, cancelAtPeriodEnd: true },
  });
  if (!user?.paddleSubscriptionId || !user.cancelAtPeriodEnd) {
    return NextResponse.json({ error: "There's no cancellation to undo." }, { status: 409 });
  }

  try {
    await resumeSubscription(user.paddleSubscriptionId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[billing] resume failed:", error);
    return NextResponse.json({ error: "Couldn't keep the subscription. Try again." }, { status: 502 });
  }
}
