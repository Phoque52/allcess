import type { ProspectStatus } from "@prisma/client";

export const STATUS_LABEL: Record<ProspectStatus, string> = {
  NEW: "New",
  SCANNING: "Scanning",
  READY: "Draft ready",
  CONTACTED: "Emailed",
  FOLLOWED_UP: "Followed up",
  REPLIED: "Replied",
  CUSTOMER: "Customer",
  NOT_INTERESTED: "Not interested",
  UNSUBSCRIBED: "Unsubscribed",
  BOUNCED: "Bounced",
  SKIPPED: "Skipped",
};

const TONE: Partial<Record<ProspectStatus, string>> = {
  READY: "bg-sev-moderate-soft text-sev-moderate",
  CONTACTED: "bg-clay text-ink",
  FOLLOWED_UP: "bg-clay text-ink",
  REPLIED: "bg-rust/15 text-rust-deep",
  CUSTOMER: "bg-rust text-white",
  UNSUBSCRIBED: "bg-sev-critical-soft text-sev-critical",
  BOUNCED: "bg-sev-critical-soft text-sev-critical",
};

export function StatusPill({ status }: { status: ProspectStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status] ?? "bg-sev-minor-soft text-sev-minor"}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
