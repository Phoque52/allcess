"use client";

import { motion } from "framer-motion";
import type { Site, Scan } from "@prisma/client";
import { SiteCard } from "@/components/sites/SiteCard";
import type { SeverityCounts } from "@/lib/severity-counts";

export function SiteList({
  sites,
  issueCounts,
}: {
  sites: (Site & { scans: Scan[] })[];
  /** Per-site issue counts by severity, keyed by site id. */
  issueCounts: Record<string, SeverityCounts>;
}) {
  return (
    // No inner scroll container: nesting a scrollable list inside a
    // scrollable page hides sites behind a scrollbar people don't expect.
    <div className="space-y-3">
      {sites.map((site, i) => (
        <motion.div
          key={site.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.3), ease: "easeOut" }}
        >
          <SiteCard
            site={site}
            lastScan={site.scans[0] ?? null}
            issueCounts={issueCounts[site.id]}
          />
        </motion.div>
      ))}
    </div>
  );
}
