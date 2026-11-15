import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { planForPrice } from "@/lib/billing/plans";

/**
 * Turns a Paddle subscription, as it arrives in a webhook, into the plan
 * fields on the account. Every subscription event carries the whole
 * subscription, so each one simply overwrites the copy: whatever order they
 * arrive in, the newest wins (see occurredAt below).
 */

/** The parts of Paddle's subscription object this uses. */
export interface PaddleSubscription {
  id: string;
  status: "active" | "trialing" | "past_due" | "paused" | "canceled" | string;
  customer_id: string;
  items: { price: { id: string } }[];
  current_billing_period: { starts_at: string; ends_at: string } | null;
  scheduled_change: { action: "cancel" | "pause" | "resume"; effective_at: string } | null;
  custom_data: Record<string, unknown> | null;
}

/** Statuses in which the customer keeps what they paid for. past_due is Paddle retrying a failed card. */
const PAID_STATUSES = new Set(["active", "trialing", "past_due"]);

export async function applySubscription(
  sub: PaddleSubscription,
  occurredAt: Date
): Promise<"updated" | "stale" | "no-account"> {
  // Find the account: the id put into the checkout's customData first, then
  // the subscription or customer already on file (events after the first).
  const userIdFromCheckout =
    typeof sub.custom_data?.userId === "string" ? sub.custom_data.userId : null;
  const user =
    (userIdFromCheckout &&
      (await prisma.user.findUnique({ where: { id: userIdFromCheckout }, select: { id: true, subscriptionEventAt: true } }))) ||
    (await prisma.user.findFirst({
      where: { OR: [{ paddleSubscriptionId: sub.id }, { paddleCustomerId: sub.customer_id }] },
      select: { id: true, subscriptionEventAt: true },
    }));
  if (!user) return "no-account";

  // Events can arrive out of order: a late "updated" must not undo a
  // "canceled" that happened after it.
  if (user.subscriptionEventAt && occurredAt < user.subscriptionEventAt) return "stale";

  const price = planForPrice(sub.items[0]?.price?.id);
  const keepsPlan = PAID_STATUSES.has(sub.status) && price !== null;

  const data: Prisma.UserUpdateInput = {
    paddleCustomerId: sub.customer_id,
    paddleSubscriptionId: sub.id,
    subscriptionStatus: sub.status,
    plan: keepsPlan ? price.plan : "FREE",
    billingInterval: keepsPlan ? price.interval : null,
    currentPeriodEnd: sub.current_billing_period
      ? new Date(sub.current_billing_period.ends_at)
      : null,
    cancelAtPeriodEnd: sub.scheduled_change?.action === "cancel",
    subscriptionEventAt: occurredAt,
  };

  await prisma.user.update({ where: { id: user.id }, data });
  return "updated";
}
