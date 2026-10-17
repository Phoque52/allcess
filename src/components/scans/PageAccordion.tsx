"use client";

import { useState } from "react";
import { ChevronDown, CheckCircle2, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { ScanPage, Violation, Platform } from "@prisma/client";
import { SeverityBadge } from "@/components/SeverityBadge";
import { ViolationList } from "@/components/scans/ViolationList";

type PageWithViolations = ScanPage & { violations: Violation[] };

/**
 * Distinct rules failing on one page, per severity.
 *
 * The stored `criticalCount`/`seriousCount` columns on ScanPage count failing
 * *elements*, which is a much larger number. Showing those in badges next to
 * a header that reads "12 issues to fix" made one page look like it had 166
 * problems when it had a handful of rules repeating over a long list.
 */
function issueCountsFor(violations: Violation[]) {
  const seen = { CRITICAL: new Set<string>(), SERIOUS: new Set<string>(), MODERATE: new Set<string>(), MINOR: new Set<string>() };
  for (const violation of violations) {
    seen[violation.impact as keyof typeof seen]?.add(violation.ruleId);
  }
  return {
    critical: seen.CRITICAL.size,
    serious: seen.SERIOUS.size,
    moderate: seen.MODERATE.size,
    minor: seen.MINOR.size,
  };
}

function PageRow({ page, platform }: { page: PageWithViolations; platform: Platform | null }) {
  const [open, setOpen] = useState(false);
  const hasIssues = (page.violationCount ?? 0) > 0;
  const issues = issueCountsFor(page.violations);
  const elementCount = page.violationCount ?? 0;

  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-clay/40"
      >
        <div className="flex min-w-0 items-center gap-3">
          {page.status === "FAILED" ? (
            <XCircle size={16} className="shrink-0 text-sev-critical" />
          ) : hasIssues ? (
            <span className="shrink-0 text-ink/40">
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </span>
          ) : (
            <CheckCircle2 size={16} className="shrink-0 text-ok" />
          )}
          <div className="min-w-0">
            <span className="block truncate text-sm">{page.url}</span>
            {hasIssues && page.status !== "FAILED" && (
              <span className="text-xs text-ink/60">
                {elementCount.toLocaleString()} element{elementCount === 1 ? "" : "s"} affected
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {page.status === "FAILED" ? (
            <span className="text-xs text-sev-critical">Failed to load</span>
          ) : !hasIssues ? (
            <span className="text-xs text-ok">No issues</span>
          ) : (
            <>
              <SeverityBadge label="Critical" count={issues.critical} color="red" />
              <SeverityBadge label="Serious" count={issues.serious} color="orange" />
              <SeverityBadge label="Moderate" count={issues.moderate} color="yellow" />
              <SeverityBadge label="Minor" count={issues.minor} color="gray" />
            </>
          )}
        </div>
      </button>

      <AnimatePresence>
        {open && hasIssues && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-line bg-canvas px-5 py-5">
              <ViolationList violations={page.violations} platform={platform} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function PageAccordion({
  pages,
  platform,
}: {
  pages: PageWithViolations[];
  platform: Platform | null;
}) {
  return (
    <ul className="rounded-lg border border-line bg-surface shadow-sm">
      {pages.map((page) => (
        <PageRow key={page.id} page={page} platform={platform} />
      ))}
    </ul>
  );
}
