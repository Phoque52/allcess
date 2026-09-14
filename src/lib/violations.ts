import type { Violation } from "@prisma/client";

export const SEVERITY_ORDER = ["CRITICAL", "SERIOUS", "MODERATE", "MINOR"];

export interface RuleGroup {
  ruleId: string;
  impact: string;
  description: string;
  helpUrl: string;
  targets: Violation["target"][];
}

/**
 * One rule (e.g. "missing alt text") commonly matches many elements on the
 * same page. Grouping by rule turns what would be N near-identical entries
 * (same description, same fix, different selector) into one entry with a
 * count and a list of the affected elements — matches how the severity
 * badges count things too, so the numbers everywhere agree. Shared between
 * the UI (ViolationList) and the PDF report so they can't drift apart.
 */
export function groupByRule(violations: Violation[]): RuleGroup[] {
  const groups = new Map<string, RuleGroup>();
  for (const v of violations) {
    const existing = groups.get(v.ruleId);
    if (existing) {
      existing.targets.push(v.target);
    } else {
      groups.set(v.ruleId, {
        ruleId: v.ruleId,
        impact: v.impact,
        description: v.description,
        helpUrl: v.helpUrl,
        targets: [v.target],
      });
    }
  }
  return [...groups.values()].sort(
    (a, b) => SEVERITY_ORDER.indexOf(a.impact) - SEVERITY_ORDER.indexOf(b.impact)
  );
}

export function formatTarget(target: Violation["target"]): string {
  if (Array.isArray(target)) return target.map((t) => String(t)).join(" ");
  return String(target);
}
