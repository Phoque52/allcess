import type { Violation, Platform } from "@prisma/client";
import { ExternalLink } from "lucide-react";
import { Favicon } from "@/components/Favicon";
import { getHostname } from "@/lib/url";
import { FixGuidance } from "@/components/scans/FixGuidance";
import { groupByRule, formatTarget } from "@/lib/violations";

const MAX_TARGETS_SHOWN = 8;

const IMPACT_STYLES: Record<string, string> = {
  CRITICAL: "bg-sev-critical-soft text-sev-critical",
  SERIOUS: "bg-sev-serious-soft text-sev-serious",
  MODERATE: "bg-sev-moderate-soft text-sev-moderate",
  MINOR: "bg-sev-minor-soft text-sev-minor",
};

function ImpactPill({ impact }: { impact: string }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
        IMPACT_STYLES[impact] ?? IMPACT_STYLES.MINOR
      }`}
    >
      {impact.charAt(0) + impact.slice(1).toLowerCase()}
    </span>
  );
}

export function ViolationList({
  violations,
  platform = null,
}: {
  violations: Violation[];
  platform?: Platform | null;
}) {
  const groups = groupByRule(violations);

  return (
    <ul className="space-y-3">
      {groups.map((group) => {
        const sourceName = getHostname(group.helpUrl);
        const shownTargets = group.targets.slice(0, MAX_TARGETS_SHOWN);
        const remaining = group.targets.length - shownTargets.length;

        return (
          <li
            key={group.ruleId}
            className="rounded-lg border border-line bg-surface p-4 shadow-sm transition-shadow duration-200 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium">{group.description}</span>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-ink/70">
                  {group.targets.length} element{group.targets.length === 1 ? "" : "s"}
                </span>
                <ImpactPill impact={group.impact} />
              </div>
            </div>
            <p className="mt-1 text-xs text-ink/70">Rule: {group.ruleId}</p>
            <div className="mt-2 space-y-1">
              {shownTargets.map((target, i) => (
                <p
                  key={i}
                  className="break-all rounded bg-clay/40 px-2 py-1 font-mono text-xs text-ink/80"
                >
                  {formatTarget(target)}
                </p>
              ))}
              {remaining > 0 && (
                <p className="px-2 text-xs text-ink/70">+{remaining} more element{remaining === 1 ? "" : "s"}</p>
              )}
            </div>
            <FixGuidance ruleId={group.ruleId} platform={platform} />
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              {sourceName && (
                <>
                  <Favicon url={group.helpUrl} size={14} />
                  <span className="text-ink/70">{sourceName}</span>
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
          </li>
        );
      })}
    </ul>
  );
}
