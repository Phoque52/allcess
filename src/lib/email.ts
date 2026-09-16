import { Resend } from "resend";
import { envString } from "@/lib/env";
import { SITE_URL } from "@/lib/site-meta";

/**
 * Transactional email: account-security messages (password reset, email
 * change, change alerts) and the results of scheduled scans.
 *
 * Sending is intentionally best-effort. A failure here must never break the
 * request that triggered it — if the verification mail doesn't go out, the
 * user can retry the change, whereas a 500 mid-way through would leave them
 * confused about whether anything happened.
 */

const FROM = envString(process.env.EMAIL_FROM, "Allcess <onboarding@resend.dev>");

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * In development without an email provider configured, print the link that
 * would have been mailed. Without this, every emailed flow (reset, email
 * change) is untestable locally. Never fires in production.
 */
export function logLinkInDev(label: string, url: string): void {
  if (process.env.NODE_ENV === "production" || emailConfigured()) return;
  console.info(`\n[dev] ${label}:\n${url}\n`);
}

async function send(to: string, subject: string, html: string): Promise<void> {
  const resend = client();
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set — skipped "${subject}" to ${to}`);
    return;
  }
  try {
    // Resend reports refusals (an unverified domain, a bad key) in `error`
    // rather than by throwing, so both paths need logging.
    const { error } = await resend.emails.send({ from: FROM, to, subject, html, text: toPlainText(html) });
    if (error) console.error(`[email] Resend refused "${subject}" to ${to}: ${error.name}: ${error.message}`);
  } catch (err) {
    console.error(`[email] failed to send "${subject}" to ${to}`, err);
  }
}

/**
 * A plain-text copy of the same message. HTML-only mail scores worse with
 * spam filters, and a text part is what plain-text clients and some screen
 * reader setups actually read.
 */
function toPlainText(html: string): string {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/gi, "$2: $1")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h1|h2|tr|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&middot;/g, "\u00b7")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    // A link whose text was already the address reads as "url: url".
    .replace(/(\S+): \1(\s|$)/g, "$1$2")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// White on the brand orange is 3.1:1, which only passes at large-text size,
// so the label is 19px bold like the site's own large buttons.
function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:#FF5A1F;color:#fff;text-decoration:none;padding:10px 18px;font-size:19px;font-weight:700">${label}</a>`;
}

function link(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="color:#C2410C">${label}</a>`;
}

function plural(count: number, noun: string): string {
  return `${count.toLocaleString("en-US")} ${noun}${count === 1 ? "" : "s"}`;
}

// Only for emails carrying a link. On the alerts, "you can ignore this" would
// contradict the body, which tells someone who didn't do this to act now.
const IGNORE_IF_NOT_YOU =
  "If you didn't request this, you can ignore this email. Nothing changes unless the link above is used.";

/**
 * The logo lockup the report PDF and the legal pages open with: the mark,
 * the name, and an orange rule under both.
 *
 * The mark is an image because email clients drop CSS transforms, and the
 * name stays real text so it survives images being blocked, scales with the
 * reader's font size, and can be read aloud. A table because Outlook ignores
 * flex, and `valign` because it ignores vertical-align in CSS.
 */
const LOGO = `
  <div style="border-bottom:2px solid #FF5A1F;padding-bottom:14px;margin-bottom:18px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">
      <tr>
        <td valign="middle" style="padding-right:9px;vertical-align:middle">
          <img src="${SITE_URL}/email-mark.png" width="18" height="22" alt="" style="display:block;border:0" />
        </td>
        <td valign="middle" style="vertical-align:middle;font-size:19px;font-weight:700;letter-spacing:-0.01em;color:#15181C">Allcess</td>
      </tr>
    </table>
  </div>`;

function layout(heading: string, body: string, footnote?: string): string {
  return `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;background:#ffffff;color:#15181C;line-height:1.5;max-width:520px">
  ${LOGO}
  <h1 style="font-size:20px;margin:0 0 16px">${heading}</h1>
  ${body}${
    footnote
      ? `
  <p style="margin-top:32px;padding-top:16px;border-top:1px solid #DCDFE3;font-size:12px;color:#6b7280">${footnote}</p>`
      : ""
  }
</div>`;
}

export async function sendEmailChangeVerification(
  to: string,
  confirmUrl: string
): Promise<void> {
  await send(
    to,
    "Confirm your new Allcess email address",
    layout(
      "Confirm your new email address",
      `<p style="margin:0 0 20px">Use the link below to confirm this address for your Allcess account. It expires in 1 hour and can only be used once.</p>
       <p style="margin:0 0 20px">${button(confirmUrl, "Confirm email address")}</p>
       <p style="margin:0;font-size:12px;color:#6b7280;word-break:break-all">Or paste this into your browser: ${confirmUrl}</p>`,
      IGNORE_IF_NOT_YOU
    )
  );
}

export async function sendEmailVerification(to: string, confirmUrl: string): Promise<void> {
  await send(
    to,
    "Confirm your email address for Allcess",
    layout(
      "Confirm your email address",
      `<p style="margin:0 0 20px">Use the link below to confirm this address for your new Allcess account. Until it's confirmed, scans stay locked and we won't email you anything else.</p>
       <p style="margin:0 0 20px">${button(confirmUrl, "Confirm my email")}</p>
       <p style="margin:0 0 20px;font-size:12px;color:#6b7280;word-break:break-all">Or paste this into your browser: ${confirmUrl}</p>
       <p style="margin:0">The link works for 24 hours.</p>`,
      "If you didn't create an Allcess account, you can ignore this email. Nothing changes unless the link above is used."
    )
  );
}

export async function sendEmailChangeAlert(to: string, newEmail: string): Promise<void> {
  await send(
    to,
    "Someone requested an email change on your Allcess account",
    layout(
      "Email change requested",
      `<p style="margin:0 0 12px">A change of the email address on your Allcess account to <strong>${escapeHtml(newEmail)}</strong> was requested, and we've sent a confirmation link to that address.</p>
       <p style="margin:0">Your current address stays active until the new one is confirmed. If this wasn't you, change your password now. Whoever did this has access to your account.</p>`
    )
  );
}

export async function sendPasswordResetLink(to: string, resetUrl: string): Promise<void> {
  await send(
    to,
    "Reset your Allcess password",
    layout(
      "Reset your password",
      `<p style="margin:0 0 20px">Use the link below to set a new password. It expires in 1 hour and can only be used once.</p>
       <p style="margin:0 0 20px">${button(resetUrl, "Choose a new password")}</p>
       <p style="margin:0 0 20px;font-size:12px;color:#6b7280;word-break:break-all">Or paste this into your browser: ${resetUrl}</p>
       <p style="margin:0">Resetting your password signs you out everywhere else.</p>`,
      IGNORE_IF_NOT_YOU
    )
  );
}

export async function sendPasswordChangedAlert(to: string): Promise<void> {
  await send(
    to,
    "Your Allcess password was changed",
    layout(
      "Your password was changed",
      `<p style="margin:0 0 12px">The password on your Allcess account was just changed, and every other signed-in device has been signed out.</p>
       <p style="margin:0">If this wasn't you, reset your password immediately and check the email address on the account.</p>`
    )
  );
}

export interface ScheduledScanResults {
  siteName: string;
  siteUrl: string;
  reportUrl: string;
  settingsUrl: string;
  pagesScanned: number;
  truncated: boolean;
  issueCount: number;
  elementCount: number;
  severity: { critical: number; serious: number; moderate: number; minor: number };
  /** Null when there's no earlier completed scan to compare with. */
  previousIssueCount: number | null;
}

const SEVERITIES = [
  ["critical", "#B91C1C"],
  ["serious", "#C2410C"],
  ["moderate", "#854D0E"],
  ["minor", "#4B5563"],
] as const;

function scanEmailFootnote(siteName: string, settingsUrl: string): string {
  return `You're getting this because automatic scans are on for ${escapeHtml(siteName)}. You can turn these emails off in ${link(settingsUrl, "Settings")}.`;
}

export async function sendScheduledScanResults(to: string, results: ScheduledScanResults): Promise<void> {
  const { issueCount, previousIssueCount } = results;
  const name = escapeHtml(results.siteName);
  const clean = issueCount === 0;

  const checked = `Your automatic scan of ${link(results.siteUrl, escapeHtml(results.siteUrl))} checked ${plural(results.pagesScanned, "page")}.${
    results.truncated ? " The site has more pages than one scan covers, so some weren't checked." : ""
  }`;

  const change =
    previousIssueCount === null
      ? ""
      : issueCount < previousIssueCount
        ? `That's ${plural(previousIssueCount - issueCount, "issue")} fewer than the previous scan.`
        : issueCount > previousIssueCount
          ? `That's ${plural(issueCount - previousIssueCount, "issue")} more than the previous scan.`
          : "Same as the previous scan.";

  const breakdown = SEVERITIES.filter(([key]) => results.severity[key] > 0)
    .map(([key, color]) => `<span style="color:${color};font-weight:600">${results.severity[key]} ${key}</span>`)
    .join(" &middot; ");

  const findings = clean
    ? change && `<p style="margin:0 0 20px">${change}</p>`
    : `<p style="margin:0 0 4px">${breakdown}</p>
       <p style="margin:0 0 20px;font-size:14px;color:#4B5563">Between them they affect ${plural(results.elementCount, "element")}.${change ? ` ${change}` : ""}</p>`;

  // Honest about what automated checks can promise, most of all when they find nothing.
  const caveat = clean
    ? "Automated checks find many common accessibility problems, but not all of them, so a clean result is a good sign rather than a guarantee."
    : "Automated checks find many common accessibility problems, but not all of them.";

  await send(
    to,
    clean ? `${results.siteName}: no issues found` : `${results.siteName}: ${plural(issueCount, "issue")} to fix`,
    layout(
      clean ? `No issues found on ${name}` : `${plural(issueCount, "issue")} to fix on ${name}`,
      `<p style="margin:0 0 16px">${checked}</p>
       ${findings}
       <p style="margin:0 0 20px">${button(results.reportUrl, "View the report")}</p>
       <p style="margin:0;font-size:12px;color:#6b7280">${caveat}</p>`,
      scanEmailFootnote(results.siteName, results.settingsUrl)
    )
  );
}

export async function sendScheduledScanFailed(
  to: string,
  details: { siteName: string; siteUrl: string; sitePageUrl: string; settingsUrl: string; reason: string }
): Promise<void> {
  const name = escapeHtml(details.siteName);
  await send(
    to,
    `${details.siteName}: the automatic scan didn't finish`,
    layout(
      `The automatic scan of ${name} didn't finish`,
      `<p style="margin:0 0 12px">We tried to scan ${link(details.siteUrl, escapeHtml(details.siteUrl))}, but the scan stopped with this message:</p>
       <p style="margin:0 0 20px;padding:10px 14px;background:#F3F4F6">${escapeHtml(details.reason)}</p>
       <p style="margin:0 0 20px">If the site was only unavailable for a moment, the next automatic scan will try again. You can also run a scan now from the site's page.</p>
       <p style="margin:0">${button(details.sitePageUrl, "Open in Allcess")}</p>`,
      scanEmailFootnote(details.siteName, details.settingsUrl)
    )
  );
}
