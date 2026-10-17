import { ArrowRight } from "lucide-react";
import type { IssueGroup } from "@/lib/scan-summary";

/**
 * The short answer to "where do I start", pulled out above the full list.
 *
 * A scan of a real storefront comes back with hundreds of findings, and a
 * bare list of them is paralysing rather than useful. These are the highest
 * severity rules with the widest spread, which is where a single template
 * change removes the most problems.
 */
export function FixFirst({ priorities }: { priorities: IssueGroup[] }) {
  if (priorities.length === 0) return null;

  return (
    <section className="rounded-lg border border-line bg-surface shadow-sm">
      <div className="border-b border-line px-6 py-5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
        <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
        Fix these first
      </h2>
      <p className="mt-1.5 text-sm text-ink/60">
        Highest severity, and spread across the most pages. Each one is usually a single
        template change.
      </p>
      </div>
      <ol className="divide-y divide-line">
        {priorities.map((group, i) => (
          <li key={group.ruleId} className="flex items-start gap-4 px-6 py-4">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rust/10 text-xs font-semibold tabular-nums text-rust-deep">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{group.description}</p>
              <p className="mt-1 text-xs text-ink/60">
                {group.elementCount.toLocaleString()} element
                {group.elementCount === 1 ? "" : "s"} across {group.pages.length} page
                {group.pages.length === 1 ? "" : "s"}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="flex items-center gap-1 border-t border-line px-6 py-3 text-xs text-ink/60">
        Full list below
        <ArrowRight size={12} />
      </p>
    </section>
  );
}
