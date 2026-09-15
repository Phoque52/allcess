"use client";

import { Download } from "lucide-react";
import { useTimeZone } from "@/components/LocalTime";
import { DEFAULT_TIME_ZONE } from "@/lib/datetime";

/** The PDF is made on the server, so the link tells it which time zone to print times in. */
export function ReportDownloadLink({ scanId, className }: { scanId: string; className?: string }) {
  const timeZone = useTimeZone();
  const href =
    timeZone === DEFAULT_TIME_ZONE
      ? `/api/scans/${scanId}/report`
      : `/api/scans/${scanId}/report?tz=${encodeURIComponent(timeZone)}`;

  return (
    <a href={href} className={className}>
      <Download size={14} />
      Download report
    </a>
  );
}
