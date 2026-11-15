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
 * Early access: until BILLING_ENFORCED is "true", every account gets the top
 * plan's limits, which is what the pricing page and the Terms promise. Flip
 * it on (with a month's notice to early users) when billing goes live.
 */
export function billingEnforced(): boolean {
  return process.env.BILLING_ENFORCED?.trim() === "true";
}

/**
 * The limits an account actually gets right now. Server-side only: the
 * variable isn't public, so in the browser this would always say "not
 * enforced". Pages work it out on the server and pass the result down.
 */
export function effectivePlan(plan: PlanId): PlanId {
  return billingEnforced() ? plan : "AGENCY";
}
