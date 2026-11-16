/**
 * The plans, their limits and their Paddle prices, in one place.
 *
 * Import-free on purpose, like scan-limits.ts: the pricing page, the billing
 * page and the server all read it, and a client component must be able to
 * import it without pulling Prisma or the Paddle API into the browser.
 */

export type PlanId = "FREE" | "STORE" | "AGENCY";
export type PaidPlanId = Exclude<PlanId, "FREE">;
export type BillingIntervalId = "MONTH" | "YEAR";
export type ScanFrequencyId = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";

export interface PlanLimits {
  name: string;
  maxSites: number;
  maxPagesPerScan: number;
  /** Automatic scan schedules the plan allows. NONE (scan by hand) is always allowed. */
  frequencies: ScanFrequencyId[];
}

export const PLANS: Record<PlanId, PlanLimits> = {
  FREE: { name: "Free", maxSites: 1, maxPagesPerScan: 25, frequencies: ["NONE"] },
  STORE: {
    name: "Store",
    maxSites: 1,
    maxPagesPerScan: 100,
    frequencies: ["NONE", "WEEKLY", "MONTHLY", "YEARLY"],
  },
  AGENCY: {
    name: "Agency",
    maxSites: 10,
    maxPagesPerScan: 100,
    frequencies: ["NONE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"],
  },
};

/** Shown on the billing page; the pricing page has the full feature lists. */
export const PLAN_PRICES: Record<PaidPlanId, Record<BillingIntervalId, string>> = {
  STORE: { MONTH: "€19", YEAR: "€190" },
  AGENCY: { MONTH: "€79", YEAR: "€790" },
};

/**
 * Paddle price ids. The defaults are the sandbox catalogue; the live account
 * has its own ids, set through these variables when billing goes live.
 * Price ids aren't secret: Paddle.js sends them from the browser anyway.
 */
export const PRICE_IDS: Record<PaidPlanId, Record<BillingIntervalId, string>> = {
  STORE: {
    MONTH: process.env.NEXT_PUBLIC_PADDLE_PRICE_STORE_MONTH?.trim() || "pri_01m7f3t4psvtsgx0t7h9j3m7yf",
    YEAR: process.env.NEXT_PUBLIC_PADDLE_PRICE_STORE_YEAR?.trim() || "pri_01m7f3v1k7bk28t29h0qpdpgyv",
  },
  AGENCY: {
    MONTH: process.env.NEXT_PUBLIC_PADDLE_PRICE_AGENCY_MONTH?.trim() || "pri_01m7f3w9sf1nvnt93jbdf3heh0",
    YEAR: process.env.NEXT_PUBLIC_PADDLE_PRICE_AGENCY_YEAR?.trim() || "pri_01m7f3x0dwczsf2f0q942k9jh3",
  },
};

/** Which plan and interval a Paddle price id stands for, or null for one we don't sell. */
export function planForPrice(
  priceId: string | null | undefined
): { plan: PaidPlanId; interval: BillingIntervalId } | null {
  if (!priceId) return null;
  for (const plan of ["STORE", "AGENCY"] as const) {
    for (const interval of ["MONTH", "YEAR"] as const) {
      if (PRICE_IDS[plan][interval] === priceId) return { plan, interval };
    }
  }
  return null;
}

/**
 * Early access and the switch to paid plans, all set by environment variables
 * (server-side only, so pages work these out on the server and pass results
 * down):
 *
 *   BILLING_ENFORCED=true       plan limits apply. Until then every account
 *                               gets the top plan, as the pricing page and
 *                               the Terms promise.
 *   EARLY_ACCESS_CUTOFF=<date>  accounts created before this date are early
 *                               users. Accounts created after it get their
 *                               real plan straight away.
 *   EARLY_ACCESS_ENDS=<date>    early users keep the top plan until this
 *                               date: at least a month after they're told,
 *                               as the Terms promise.
 *
 * Dates are ISO, e.g. 2026-12-01. Without a cutoff, nobody counts as an early
 * user once billing is enforced.
 */
export function billingEnforced(): boolean {
  return process.env.BILLING_ENFORCED?.trim() === "true";
}

function envDate(name: string): Date | null {
  const value = process.env[name]?.trim();
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** The two account fields the rules above need. */
export interface PlanHolder {
  plan: PlanId;
  createdAt: Date;
}

/**
 * Whether this account still has early access, and until when. `endsAt` is
 * null while billing isn't enforced at all (early access has no end date yet).
 */
export function earlyAccessFor(
  user: PlanHolder,
  now: Date = new Date()
): { active: boolean; endsAt: Date | null } {
  if (!billingEnforced()) return { active: true, endsAt: null };
  const cutoff = envDate("EARLY_ACCESS_CUTOFF");
  const ends = envDate("EARLY_ACCESS_ENDS");
  const isEarlyUser = cutoff !== null && user.createdAt < cutoff;
  if (isEarlyUser && ends && now < ends) return { active: true, endsAt: ends };
  return { active: false, endsAt: null };
}

/** The limits an account actually gets right now: its own plan, or the top plan during early access. */
export function effectivePlan(user: PlanHolder): PlanId {
  return earlyAccessFor(user).active ? "AGENCY" : user.plan;
}
