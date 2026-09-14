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
    <section className="rounded-lg border border-rust/40 bg-surface p-5 shadow-[0_0_24px_-10px_rgba(255,90,31,0.4)]">
      <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-rust-deep">
        <span className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust" aria-hidden="true" />
        Fix these first
      </h2>
      <p className="mt-1.5 text-sm text-ink/60">
        Highest severity, and spread across the most pages. Each one is usually a single
        template change.
      </p>
      <ol className="mt-4 space-y-3">
        {priorities.map((group, i) => (
          <li key={group.ruleId} className="flex items-start gap-3">
            <span className="mt-0.5 text-sm font-semibold text-rust-deep">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{group.description}</p>
              <p className="mt-0.5 text-xs text-ink/60">
                {group.elementCount.toLocaleString()} element
                {group.elementCount === 1 ? "" : "s"} across {group.pages.length} page
                {group.pages.length === 1 ? "" : "s"}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 inline-flex items-center gap-1 text-xs text-ink/60">
        Full list below
        <ArrowRight size={12} />
      </p>
    </section>
  );
}
