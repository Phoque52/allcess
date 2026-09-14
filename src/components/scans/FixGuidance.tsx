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
        className="inline-flex items-center gap-1.5 text-xs font-medium text-moss transition-colors hover:text-moss/80"
      >
        <Wrench size={12} />
        How to fix this
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-2 space-y-2 rounded-md border border-moss/20 bg-moss/5 p-3 text-xs text-ink/80">
          <p>{remediation.generic}</p>
          {remediation.platformNote && (
            <p className="border-t border-moss/20 pt-2">
              <span className="font-medium text-moss">For your platform: </span>
              {remediation.platformNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
