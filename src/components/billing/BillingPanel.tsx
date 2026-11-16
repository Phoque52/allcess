"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LocalTime } from "@/components/LocalTime";
import { btnPrimary, btnSecondary } from "@/lib/styles";
import {
  PLANS,
  PLAN_PRICES,
  PRICE_IDS,
  type BillingIntervalId,
  type PaidPlanId,
  type PlanId,
} from "@/lib/billing/plans";

/** The slice of Paddle.js (loaded from Paddle's CDN) this page calls. */
interface PaddleJs {
  Environment: { set(env: "sandbox"): void };
  Initialize(options: { token: string; eventCallback?: (event: { name?: string }) => void }): void;
  Checkout: {
    open(options: {
      items: { priceId: string; quantity: number }[];
      customer?: { email: string };
      customData?: Record<string, string>;
      settings?: { displayMode?: "overlay"; theme?: "light" | "dark"; locale?: string; allowLogout?: boolean };
    }): void;
  };
}
declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

export interface BillingPanelProps {
  userId: string;
  email: string;
  plan: PlanId;
  interval: BillingIntervalId | null;
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasCustomer: boolean;
  /** When the last subscription event was applied: the page polls until it moves. */
  lastEventAt: string | null;
  earlyAccess: boolean;
  /** When this early user's free access ends, once billing has a start date. */
  earlyAccessEndsAt: string | null;
  paddleToken: string | null;
  paddleEnvironment: "sandbox" | "production";
}

const PAID: PaidPlanId[] = ["STORE", "AGENCY"];
const SUBSCRIBED = new Set(["active", "trialing", "past_due"]);

type Pending = { plan: PaidPlanId; interval: BillingIntervalId } | null;

export function BillingPanel(props: BillingPanelProps) {
  const router = useRouter();
  const subscribed = SUBSCRIBED.has(props.status ?? "");
  const [interval, setPeriod] = useState<BillingIntervalId>(props.interval ?? "MONTH");
  const [paddleReady, setPaddleReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmChange, setConfirmChange] = useState<Pending>(null);
  const lastEventAt = useRef(props.lastEventAt);

  // After a checkout or a plan change, the account changes when Paddle's
  // webhook arrives. Poll until it has, then reload the page's data.
  const waitForUpdate = useCallback(() => {
    setWaiting(true);
    const started = Date.now();
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch("/api/billing/status", { cache: "no-store" });
        const data = await res.json();
        if (data?.subscriptionEventAt && data.subscriptionEventAt !== lastEventAt.current) {
          window.clearInterval(timer);
          lastEventAt.current = data.subscriptionEventAt;
          setWaiting(false);
          router.refresh();
          return;
        }
      } catch {
        // Keep trying until the time limit.
      }
      if (Date.now() - started > 90_000) {
        window.clearInterval(timer);
        setWaiting(false);
        setError(
          "Your payment went through, but the plan hasn't updated yet. Refresh this page in a minute; if it still hasn't changed, email us."
        );
      }
    }, 2000);
  }, [router]);

  const initPaddle = useCallback(() => {
    const paddle = window.Paddle;
    if (!paddle || !props.paddleToken) return;
    if (props.paddleEnvironment === "sandbox") paddle.Environment.set("sandbox");
    paddle.Initialize({
      token: props.paddleToken,
      eventCallback: (event) => {
        if (event.name === "checkout.completed") waitForUpdate();
      },
    });
    setPaddleReady(true);
  }, [props.paddleToken, props.paddleEnvironment, waitForUpdate]);

  // Paddle.js may already be on the page after a client-side navigation.
  useEffect(() => {
    if (window.Paddle) initPaddle();
  }, [initPaddle]);

  function openCheckout(plan: PaidPlanId) {
    setError(null);
    window.Paddle?.Checkout.open({
      items: [{ priceId: PRICE_IDS[plan][interval], quantity: 1 }],
      customer: { email: props.email },
      // How the webhook knows which Allcess account paid.
      customData: { userId: props.userId },
      settings: { displayMode: "overlay", theme: "light", allowLogout: false },
    });
  }

  async function post(path: string, body?: unknown): Promise<Record<string, unknown> | null> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        return null;
      }
      return data;
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function openPortal() {
    const data = await post("/api/billing/portal");
    if (typeof data?.url === "string") window.location.href = data.url;
  }

  async function changePlan(target: Pending) {
    if (!target) return;
    const data = await post("/api/billing/change-plan", { priceId: PRICE_IDS[target.plan][target.interval] });
    setConfirmChange(null);
    if (data) waitForUpdate();
  }

  async function resume() {
    if (await post("/api/billing/resume")) waitForUpdate();
  }

  const configured = Boolean(props.paddleToken);

  return (
    <div className="space-y-8">
      {configured && (
        <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" strategy="afterInteractive" onLoad={initPaddle} />
      )}

      {props.earlyAccess && (
        <p className="rounded-lg border border-line bg-clay/40 p-4 text-sm leading-6 text-ink/80">
          <strong className="font-semibold text-ink">Early access:</strong>{" "}
          {props.earlyAccessEndsAt ? (
            <>
              as one of our first users, you have every feature free until{" "}
              <LocalTime date={props.earlyAccessEndsAt} format="date" />. After that your account
              moves to the plan shown here, and nothing is charged unless you choose a paid plan
              yourself.
            </>
          ) : (
            <>
              every feature is free for now, whatever plan this shows. You&apos;ll hear from us at
              least a month before paid plans start, and nothing is charged unless you choose a plan
              yourself.
            </>
          )}
        </p>
      )}

      {/* Current plan */}
      <section className="rounded-lg border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold">Your plan</h2>
        <p className="mt-2 text-2xl font-semibold">
          {PLANS[props.plan].name}
          {props.plan !== "FREE" && props.interval && (
            <span className="ml-2 text-base font-normal text-ink/60">
              {PLAN_PRICES[props.plan as PaidPlanId][props.interval]} /{" "}
              {props.interval === "MONTH" ? "month" : "year"}
            </span>
          )}
        </p>

        {subscribed && props.currentPeriodEnd && (
          <p className="mt-2 text-sm text-ink/70">
            {props.cancelAtPeriodEnd ? (
              <>
                Cancelled. You keep {PLANS[props.plan].name} until{" "}
                <LocalTime date={props.currentPeriodEnd} format="date" />, then move to Free.
              </>
            ) : (
              <>
                Renews on <LocalTime date={props.currentPeriodEnd} format="date" />.
              </>
            )}
          </p>
        )}
        {props.status === "past_due" && (
          <p className="mt-2 text-sm font-medium text-sev-critical">
            Your last payment didn&apos;t go through. Paddle will try again; update your card in the
            billing portal to keep your plan.
          </p>
        )}

        {(props.hasCustomer || props.cancelAtPeriodEnd) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {props.cancelAtPeriodEnd && (
              <button type="button" onClick={resume} disabled={busy} className={btnPrimary}>
                Keep my subscription
              </button>
            )}
            {props.hasCustomer && (
              <button type="button" onClick={openPortal} disabled={busy} className={btnSecondary}>
                Manage billing, invoices or cancel
              </button>
            )}
          </div>
        )}
      </section>

      {/* Plans */}
      <section aria-labelledby="plans-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="plans-heading" className="text-lg font-semibold">
            {subscribed ? "Change plan" : "Choose a plan"}
          </h2>
          <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-md border border-line-strong bg-surface p-0.5">
            {(["MONTH", "YEAR"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={interval === value}
                onClick={() => setPeriod(value)}
                className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  interval === value ? "bg-ink text-cream" : "text-ink/70 hover:text-ink"
                }`}
              >
                {value === "MONTH" ? "Monthly" : "Yearly (2 months free)"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {PAID.map((plan) => {
            const isCurrent = subscribed && props.plan === plan && props.interval === interval;
            const limits = PLANS[plan];
            return (
              <div key={plan} className="flex flex-col rounded-lg border border-line bg-surface p-6 shadow-sm">
                <h3 className="text-base font-semibold">{limits.name}</h3>
                <p className="mt-2">
                  <span className="text-3xl font-semibold tabular-nums">{PLAN_PRICES[plan][interval]}</span>
                  <span className="ml-1 text-sm text-ink/60">/ {interval === "MONTH" ? "month" : "year"} + VAT</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-ink/80">
                  <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-moss" aria-hidden="true" />{limits.maxSites === 1 ? "1 site" : `Up to ${limits.maxSites} sites`}</li>
                  <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-moss" aria-hidden="true" />Up to {limits.maxPagesPerScan} pages per scan</li>
                  <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-moss" aria-hidden="true" />{plan === "AGENCY" ? "Daily, weekly or monthly automatic scans" : "Weekly or monthly automatic scans"}</li>
                </ul>
                <div className="mt-6">
                  {isCurrent ? (
                    <p className="text-sm font-medium text-ink/60">Your current plan</p>
                  ) : subscribed ? (
                    <button
                      type="button"
                      disabled={busy || waiting || props.cancelAtPeriodEnd}
                      onClick={() => setConfirmChange({ plan, interval })}
                      className={`w-full ${btnSecondary}`}
                    >
                      Switch to {limits.name} {interval === "MONTH" ? "monthly" : "yearly"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!configured || !paddleReady || waiting}
                      onClick={() => openCheckout(plan)}
                      className={`w-full ${plan === "STORE" ? btnPrimary : btnSecondary}`}
                    >
                      Choose {limits.name}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {subscribed && props.cancelAtPeriodEnd && (
          <p className="mt-3 text-sm text-ink/60">Keep your subscription first to switch plans.</p>
        )}
        {!configured && (
          <p className="mt-3 text-sm text-ink/60">Payments aren&apos;t set up on this server yet.</p>
        )}
        <p className="mt-4 text-sm text-ink/60">
          Payments are handled by Paddle, our reseller. Any payment can be refunded in full within 14
          days.
        </p>
      </section>

      <div aria-live="polite" className="text-sm">
        {waiting && <p className="font-medium text-ink">Updating your plan…</p>}
        {error && <p className="font-medium text-sev-critical">{error}</p>}
      </div>

      <ConfirmDialog
        open={confirmChange !== null}
        title={confirmChange ? `Switch to ${PLANS[confirmChange.plan].name} ${confirmChange.interval === "MONTH" ? "monthly" : "yearly"}?` : ""}
        description="The change starts now. Paddle charges or credits the difference for the rest of this billing period, and the next renewal is at the new price."
        confirmLabel="Switch plan"
        danger={false}
        loading={busy}
        onConfirm={() => changePlan(confirmChange)}
        onCancel={() => setConfirmChange(null)}
      />
    </div>
  );
}
