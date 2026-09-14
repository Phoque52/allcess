"use client";

import { useState } from "react";
import { Layers, FileText } from "lucide-react";
import type { Platform, ScanPage, Violation } from "@prisma/client";
import type { IssueGroup } from "@/lib/scan-summary";
import { IssueList } from "@/components/scans/IssueList";
import { PageAccordion } from "@/components/scans/PageAccordion";

type PageWithViolations = ScanPage & { violations: Violation[] };

/**
 * Two ways to read the same findings. "By issue" is the default because it
 * maps onto how fixes actually get made (one template, many pages), while
 * "By page" is what you want once you're checking a specific URL.
 */
export function ScanResultsView({
  groups,
  pages,
  platform,
}: {
  groups: IssueGroup[];
  pages: PageWithViolations[];
  platform: Platform | null;
}) {
  const [view, setView] = useState<"issue" | "page">("issue");

  const tabs = [
    { key: "issue" as const, label: `By issue (${groups.length})`, icon: Layers },
    { key: "page" as const, label: `By page (${pages.length})`, icon: FileText },
  ];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Group results by"
        className="mb-4 inline-flex border border-line bg-surface p-0.5"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = view === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={selected}
              type="button"
              onClick={() => setView(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors ${
                selected ? "bg-rust font-semibold text-on-rust" : "text-ink/70 hover:bg-clay/60 hover:text-ink"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {view === "issue" ? (
        <IssueList groups={groups} platform={platform} />
      ) : (
        <PageAccordion pages={pages} platform={platform} />
      )}
    </div>
  );
}
