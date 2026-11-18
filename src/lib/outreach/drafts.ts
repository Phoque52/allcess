import "server-only";
import type { Prospect } from "@prisma/client";
import { SITE_URL, LEGAL_ADDRESS } from "@/lib/site-meta";
import type { ProspectScanSummary } from "@/lib/outreach/summary";

/**
 * The emails themselves. Plain text, short, written by a person to a person:
 * no images, no tracking pixels, no HTML layout, one link to the report and
 * one to opt out. That is what reads as a real message to both the reader and
 * the spam filter, and it's also simply the honest version.
 *
 * Every message carries what the US CAN-SPAM Act asks of commercial email: a
 * truthful subject, who it's from, a postal address and a working way to opt
 * out.
 */

export const reportUrl = (p: Pick<Prospect, "token">) => `${SITE_URL}/r/${p.token}`;
export const unsubscribeUrl = (p: Pick<Prospect, "token">) => `${SITE_URL}/unsubscribe/${p.token}`;
/** RFC 8058 one-click endpoint, for the List-Unsubscribe header. */
export const oneClickUnsubscribeUrl = (p: Pick<Prospect, "token">) =>
  `${SITE_URL}/api/outreach/unsubscribe/${p.token}`;

function greeting(p: Prospect): string {
  const first = p.contactName?.trim().split(/\s+/)[0];
  return first ? `Hi ${first},` : "Hi,";
}

function footer(p: Prospect): string {
  const address = LEGAL_ADDRESS ? `Allcess, ${LEGAL_ADDRESS}` : "Allcess";
  return [
    "--",
    address,
    `If you'd rather not hear from me again: ${unsubscribeUrl(p)}`,
  ].join("\n");
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function topIssues(summary: ProspectScanSummary, max = 3): string {
  return summary.issues
    .slice(0, max)
    .map((i) => `- ${i.shortName} (${plural(i.count, "place")})`)
    .join("\n");
}

function blockingCount(summary: ProspectScanSummary): number {
  return summary.bySeverity.critical + summary.bySeverity.serious;
}

export interface Draft {
  subject: string;
  body: string;
}

export function firstEmail(p: Prospect, summary: ProspectScanSummary): Draft {
  const pages = plural(summary.pagesScanned, "page");
  const issues = plural(summary.issueCount, "accessibility issue");
  const blocking = blockingCount(summary);

  if (p.kind === "AGENCY") {
    return {
      subject: `Accessibility check of ${p.domain}`,
      body: [
        greeting(p),
        "",
        `I ran a free accessibility scan on ${p.domain} and it found ${issues} across ${pages}. The main ones:`,
        "",
        topIssues(summary),
        "",
        `The full report, with where each problem is and how to fix it, is here (no sign-up): ${reportUrl(p)}`,
        "",
        "I'm writing to you as an agency because this is the same check your clients' stores need. More of them are asking about the ADA in the US and the European Accessibility Act in the EU, and Allcess scans up to 10 client stores on a schedule, explains each problem in plain language and gives you a PDF report to send them.",
        "",
        "If that would be useful for your clients, I'd be glad to set you up. If not, I hope the report helps with your own site.",
        "",
        "Ayaz",
        "Allcess, allcess.com",
        "",
        footer(p),
      ].join("\n"),
    };
  }

  return {
    subject: `Accessibility check of ${p.domain}`,
    body: [
      greeting(p),
      "",
      `I ran a free accessibility scan on ${p.domain} and it found ${issues} across ${pages}` +
        (blocking > 0
          ? `, ${blocking} of them serious enough to stop some customers from using the store.`
          : ".") +
        " The main ones:",
      "",
      topIssues(summary),
      "",
      `The full report, with where each problem is and how to fix it, is here (no sign-up): ${reportUrl(p)}`,
      "",
      "Problems like these keep people who use screen readers or a keyboard from buying, and in the US they're also behind thousands of accessibility lawsuits against online stores every year. Most are quick fixes in the theme.",
      "",
      "I built Allcess to keep checking stores like yours automatically and tell you when something new breaks. If that sounds useful, I'd be glad to set you up. If not, I hope the report helps.",
      "",
      "Ayaz",
      "Allcess, allcess.com",
      "",
      footer(p),
    ].join("\n"),
  };
}

export function followUpEmail(p: Prospect, firstSubject: string): Draft {
  return {
    subject: firstSubject.startsWith("Re: ") ? firstSubject : `Re: ${firstSubject}`,
    body: [
      greeting(p),
      "",
      `Just making sure my note about ${p.domain} reached you. The free report is still here: ${reportUrl(p)}`,
      "",
      "If accessibility isn't a priority right now, no problem at all, and I won't write again.",
      "",
      "Ayaz",
      "",
      footer(p),
    ].join("\n"),
  };
}
