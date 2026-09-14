"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ExternalLink, FileWarning } from "lucide-react";
import type { Platform } from "@prisma/client";
import type { IssueGroup } from "@/lib/scan-summary";
import { FixGuidance } from "@/components/scans/FixGuidance";
import { Favicon } from "@/components/Favicon";
import { getHostname } from "@/lib/url";
import { SEVERITY_PILL, type SeverityKey } from "@/lib/severity";

const MAX_PAGES_SHOWN = 8;

function ImpactPill({ impact }: { impact: string }) {
  const key = impact.toLowerCase() as SeverityKey;
  const style = SEVERITY_PILL[key] ?? SEVERITY_PILL.minor;
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {impact.charAt(0) + impact.slice(1).toLowerCase()}
    </span>
  );
}

function IssueRow({ group, platform }: { group: IssueGroup; platform: Platform | null }) {
  const [open, setOpen] = useState(false);
  const [showAllPages, setShowAllPages] = useState(false);
  const sourceName = getHostname(group.helpUrl);
  const pagesShown = showAllPages ? group.pages : group.pages.slice(0, MAX_PAGES_SHOWN);

  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-clay/30"
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <ChevronDown
            size={16}
            className={`mt-0.5 shrink-0 text-ink/40 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
          <div className="min-w-0">
            <p className="font-medium">{group.description}</p>
            <p className="mt-0.5 text-xs text-ink/60">
              {group.elementCount.toLocaleString()} element
              {group.elementCount === 1 ? "" : "s"} on {group.pages.length} page
              {group.pages.length === 1 ? "" : "s"} · {group.ruleId}
            </p>
          </div>
        </div>
        <ImpactPill impact={group.impact} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-4 bg-clay/20 px-4 pb-4 pt-1">
              <FixGuidance ruleId={group.ruleId} platform={platform} />

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
                  Example elements
                </p>
                <div className="mt-1.5 space-y-1">
                  {group.sampleTargets.map((target, i) => (
                    <p
                      key={i}
                      className="break-all rounded bg-surface px-2 py-1 font-mono text-xs text-ink/80"
                    >
                      {target}
                    </p>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
                  Affected pages
                </p>
                <ul className="mt-1.5 space-y-1">
                  {pagesShown.map((page) => (
                    <li
                      key={page.url}
                      className="flex items-baseline justify-between gap-3 text-xs"
                    >
                      <span className="min-w-0 break-all text-ink/80">{page.url}</span>
                      <span className="shrink-0 text-ink/60">
                        {page.count}×
                      </span>
                    </li>
                  ))}
                </ul>
                {group.pages.length > MAX_PAGES_SHOWN && (
                  <button
                    type="button"
                    onClick={() => setShowAllPages((v) => !v)}
                    className="mt-2 text-xs font-medium text-rust-deep transition-colors hover:text-rust-deeper"
                  >
                    {showAllPages
                      ? "Show fewer"
                      : `Show all ${group.pages.length} pages`}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {sourceName && (
                  <>
                    <Favicon url={group.helpUrl} size={14} />
                    <span className="text-ink/60">{sourceName}</span>
                    <span className="text-ink/30">·</span>
                  </>
                )}
                <a
                  href={group.helpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-rust-deep transition-colors hover:text-rust-deeper"
                >
                  Learn more about this rule
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * The scan's findings rolled up by rule rather than by page, so one
 * template-level fix reads as one line of work instead of forty.
 */
export function IssueList({
  groups,
  platform,
}: {
  groups: IssueGroup[];
  platform: Platform | null;
}) {
  const [severity, setSeverity] = useState<string>("ALL");

  const filters = ["ALL", "CRITICAL", "SERIOUS", "MODERATE", "MINOR"].filter(
    (level) => level === "ALL" || groups.some((g) => g.impact === level)
  );
  const visible = severity === "ALL" ? groups : groups.filter((g) => g.impact === severity);

  return (
    <div>
      {filters.length > 2 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {filters.map((level) => {
            const count =
              level === "ALL"
                ? groups.length
                : groups.filter((g) => g.impact === level).length;
            const selected = severity === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setSeverity(level)}
                aria-pressed={selected}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selected
                    ? "border-rust bg-rust font-semibold text-on-rust"
                    : "border-line bg-surface text-ink/70 hover:border-rust-deep/50 hover:text-ink"
                }`}
              >
                {level === "ALL" ? "All" : level.charAt(0) + level.slice(1).toLowerCase()} (
                {count})
              </button>
            );
          })}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-line bg-surface/60 px-4 py-6 text-sm text-ink/60">
          <FileWarning size={16} />
          Nothing at this severity.
        </div>
      ) : (
        <ul className="rounded-lg border border-line bg-surface shadow-sm">
          {visible.map((group) => (
            <IssueRow key={group.ruleId} group={group} platform={platform} />
          ))}
        </ul>
      )}
    </div>
  );
}
