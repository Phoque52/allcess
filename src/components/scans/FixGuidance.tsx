"use client";

import { useState } from "react";
import { Wrench, ChevronDown } from "lucide-react";
import type { Platform } from "@prisma/client";
import { getRemediation } from "@/lib/remediation";

export function FixGuidance({ ruleId, platform }: { ruleId: string; platform: Platform | null }) {
  const [open, setOpen] = useState(false);
  const remediation = getRemediation(ruleId, platform);

  if (!remediation) return null;

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-rust-deep transition-colors hover:text-rust-deeper"
      >
        <Wrench size={12} />
        How to fix this
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-2 space-y-2 rounded-md border border-line bg-surface p-4 text-sm leading-6 text-ink/80">
          <p>{remediation.generic}</p>
          {remediation.platformNote && (
            <p className="border-t border-line pt-2">
              <span className="font-medium text-ink">For your platform: </span>
              {remediation.platformNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
