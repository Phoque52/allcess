import "server-only";
import crypto from "node:crypto";

/**
 * The few Paddle Billing API calls Allcess needs, made with fetch rather than
 * Paddle's SDK: verifying webhooks, opening the customer portal, and changing
 * a subscription's plan. Each is one HTTP call, and fewer dependencies is
 * fewer things to update.
 *
 * Settings (never committed; .env locally, Variables on Railway):
 *   NEXT_PUBLIC_PADDLE_ENV           "sandbox" or "production"
 *   NEXT_PUBLIC_PADDLE_CLIENT_TOKEN  for Paddle.js in the browser
 *   PADDLE_API_KEY                   server-side API key
 *   PADDLE_WEBHOOK_SECRET            the notification destination's secret
 */

export function paddleEnvironment(): "sandbox" | "production" {
  return process.env.NEXT_PUBLIC_PADDLE_ENV?.trim() === "production" ? "production" : "sandbox";
}

function apiBase(): string {
  return paddleEnvironment() === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export class PaddleNotConfiguredError extends Error {
  constructor(what: string) {
    super(`Paddle isn't configured: ${what} is missing.`);
  }
}

async function paddleRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.PADDLE_API_KEY?.trim();
  if (!key) throw new PaddleNotConfiguredError("PADDLE_API_KEY");
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = body?.error?.detail ?? body?.error?.code ?? res.statusText;
    throw new Error(`Paddle API ${init.method ?? "GET"} ${path} failed (${res.status}): ${detail}`);
  }
  return body?.data as T;
}

/**
 * Checks a webhook really came from Paddle. The Paddle-Signature header is
 * "ts=<unix seconds>;h1=<hex HMAC-SHA256 of `${ts}:${rawBody}`>", keyed with
 * the destination's secret. Requests older than five minutes are refused, so
 * a captured request can't be replayed later.
 */
export function verifyWebhookSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!secret) throw new PaddleNotConfiguredError("PADDLE_WEBHOOK_SECRET");
  if (!header) return false;

  const parts = Object.fromEntries(
    header.split(";").map((part) => {
      const [k, ...v] = part.split("=");
      return [k.trim(), v.join("=").trim()];
    })
  );
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1 || !/^\d+$/.test(ts)) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 5 * 60) return false;

  const expected = crypto.createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(h1, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * A one-time link to Paddle's customer portal, where a customer changes their
 * card, downloads invoices or cancels. Paddle hosts it, so card details never
 * touch Allcess.
 */
export async function createPortalSession(
  customerId: string,
  subscriptionId: string | null
): Promise<string> {
  const data = await paddleRequest<{
    urls: { general: { overview: string }; subscriptions: { id: string; cancel_subscription: string; update_subscription_payment_method: string }[] };
  }>(`/customers/${encodeURIComponent(customerId)}/portal-sessions`, {
    method: "POST",
    body: JSON.stringify(subscriptionId ? { subscription_ids: [subscriptionId] } : {}),
  });
  return data.urls.general.overview;
}

/**
 * Moves an existing subscription to another price: Store to Agency, or
 * monthly to yearly. Prorated and charged straight away, so the new limits
 * and the payment line up. The webhook that follows updates the account.
 */
export async function changeSubscriptionPrice(subscriptionId: string, priceId: string): Promise<void> {
  await paddleRequest(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: "PATCH",
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      proration_billing_mode: "prorated_immediately",
    }),
  });
}

/** Undoes a cancellation that hasn't taken effect yet, so the subscription renews as normal. */
export async function resumeSubscription(subscriptionId: string): Promise<void> {
  await paddleRequest(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: "PATCH",
    body: JSON.stringify({ scheduled_change: null }),
  });
}
