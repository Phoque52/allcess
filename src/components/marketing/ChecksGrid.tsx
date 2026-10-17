"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check as CheckIcon, Wrench } from "lucide-react";
import { CHECKS, CHECK_CATEGORIES, type CheckCategory } from "@/lib/marketing/checks";

/**
 * Filterable catalogue of the checks a scan runs. Every row is a real
 * axe-core rule; the wrench marks the ones we ship written fix guidance for,
 * so the page distinguishes "we detect this" from "we tell you how to fix it"
 * instead of blurring the two.
 */
export function ChecksGrid({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<CheckCategory | "All">("All");

  const visible = active === "All" ? CHECKS : CHECKS.filter((c) => c.category === active);
  const shown = compact ? visible.slice(0, 12) : visible;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter checks by category">
        {(["All", ...CHECK_CATEGORIES] as const).map((category) => {
          const selected = active === category;
          const count =
            category === "All"
              ? CHECKS.length
              : CHECKS.filter((c) => c.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              aria-pressed={selected}
              className={`inline-flex h-8 items-center rounded-full border px-3.5 text-sm font-medium transition-colors ${
                selected
                  ? "border-ink bg-ink text-cream"
                  : "border-line-strong/60 bg-surface text-ink/70 hover:border-ink/40 hover:text-ink"
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((check, i) => (
            <motion.li
              key={`${check.category}-${check.ruleId}-${check.title}`}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.015, 0.2) }}
              className="flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3.5"
            >
              <CheckIcon size={16} className="mt-0.5 shrink-0 text-ok" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{check.title}</p>
                <p className="mt-1 font-mono text-xs text-ink/60">{check.ruleId}</p>
              </div>
              {check.guided && (
                <span
                  title="Includes written fix guidance"
                  className="mt-0.5 shrink-0 text-rust-deep"
                >
                  <Wrench size={14} />
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <p className="mt-5 flex items-center gap-2 text-sm text-ink/60">
        <Wrench size={14} className="shrink-0 text-rust-deep" />
        marks checks that come with written fix guidance, tailored to Shopify or WooCommerce
        when we detect one.
      </p>
    </div>
  );
}
