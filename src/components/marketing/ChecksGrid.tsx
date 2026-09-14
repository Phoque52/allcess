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
      <div className="flex flex-wrap gap-1.5">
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
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                selected
                  ? "border-rust bg-rust font-semibold text-on-rust"
                  : "border-line bg-surface text-ink/70 hover:border-rust-deep/50 hover:text-ink"
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((check, i) => (
            <motion.li
              key={`${check.category}-${check.ruleId}-${check.title}`}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.015, 0.2) }}
              className="flex items-start gap-2.5 rounded-md border border-line bg-surface px-3 py-2.5"
            >
              <CheckIcon size={14} className="mt-0.5 shrink-0 text-moss" />
              <div className="min-w-0 flex-1">
                <p className="text-sm">{check.title}</p>
                <p className="mt-0.5 font-mono text-[11px] text-ink/60">{check.ruleId}</p>
              </div>
              {check.guided && (
                <span
                  title="Includes written fix guidance"
                  className="mt-0.5 shrink-0 text-rust-deep"
                >
                  <Wrench size={13} />
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-ink/60">
        <Wrench size={12} className="text-rust-deep" />
        marks checks that come with written fix guidance, tailored to Shopify or WooCommerce
        when we detect one.
      </p>
    </div>
  );
}
