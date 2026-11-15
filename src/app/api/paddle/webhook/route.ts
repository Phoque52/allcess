import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/billing/paddle";
import { applySubscription, type PaddleSubscription } from "@/lib/billing/subscription-sync";

/**
 * Paddle's notifications arrive here: every change to a subscription,
 * whether it came from a checkout, a renewal, a failed card, a cancellation
 * in the customer portal or a refund done in Paddle's dashboard.
 *
 * Paddle retries anything that isn't answered with a 2xx, so the rules are:
 * refuse anything unsigned, answer 200 for events already handled or not
 * relevant, and only answer 5xx when something went wrong that a retry
 * could fix.
 */

const SUBSCRIPTION_EVENTS = new Set([
  "subscription.created",
  "subscription.updated",
  "subscription.activated",
  "subscription.canceled",
  "subscription.past_due",
  "subscription.paused",
  "subscription.resumed",
  "subscription.trialing",
]);

export async function POST(req: Request) {
  // The signature covers the exact bytes Paddle sent, so read the raw text
  // before parsing anything.
  const rawBody = await req.text();
  let valid = false;
  try {
    valid = verifyWebhookSignature(rawBody, req.headers.get("paddle-signature"));
  } catch (error) {
    console.error("[paddle] webhook received but not configured:", error);
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }
  if (!valid) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  const event = JSON.parse(rawBody) as {
    event_id: string;
    event_type: string;
    occurred_at: string;
    data: unknown;
  };

  if (!SUBSCRIPTION_EVENTS.has(event.event_type)) {
    return NextResponse.json({ received: true, ignored: event.event_type });
  }

  // Record the event first: if Paddle delivers it twice, the second insert
  // hits the primary key and is skipped.
  try {
    await prisma.paddleEvent.create({
      data: { id: event.event_id, type: event.event_type, occurredAt: new Date(event.occurred_at) },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    throw error;
  }

  const sub = event.data as PaddleSubscription;

  try {
    const result = await applySubscription(sub, new Date(event.occurred_at));
    if (result === "no-account") {
      // A subscription for an account that's gone (deleted mid-checkout, or
      // a sandbox test). Nothing to update; answering 200 stops the retries.
      console.warn(`[paddle] ${event.event_type} ${sub.id}: no matching account`);
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    // Let Paddle retry: forget the event so the retry isn't seen as a duplicate.
    await prisma.paddleEvent.delete({ where: { id: event.event_id } }).catch(() => {});
    console.error(`[paddle] failed to apply ${event.event_type} ${sub.id}:`, error);
    return NextResponse.json({ error: "Failed to apply" }, { status: 500 });
  }
}
