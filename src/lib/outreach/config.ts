import "server-only";
import { envPositiveInt, envString } from "@/lib/env";

/**
 * Outreach settings, all from environment variables so nothing about who
 * sends what, and how much, lives in the code.
 *
 *   ADMIN_EMAILS              comma-separated accounts that can open /admin
 *   (the mailbox itself is connected from the Outreach page and sends
 *   through Zoho's API; SMTP below is only a fallback, and Railway blocks
 *   it on smaller plans)
 *   OUTREACH_ZOHO_REGION      Zoho data centre: eu (default), com or in
 *   OUTREACH_SMTP_HOST        the mailbox's SMTP server, e.g. smtp.zoho.eu
 *   OUTREACH_SMTP_PORT        465 (TLS) by default
 *   OUTREACH_SMTP_USER        usually the address itself
 *   OUTREACH_SMTP_PASS        an app password for that mailbox
 *   OUTREACH_FROM_EMAIL       hello@allcess.com by default
 *   OUTREACH_FROM_NAME        "Ayaz from Allcess" by default
 *   OUTREACH_DAILY_LIMIT      most emails sent per day (UTC), 10 by default
 *   OUTREACH_SEND_HOURS_UTC   window for US recipients, "13-21" by default:
 *                             9am to 5pm on the US east coast
 *   OUTREACH_SEND_HOURS_UTC_EUROPE  window for European recipients, "7-15"
 *   OUTREACH_FOLLOW_UP_DAYS   days without a reply before a follow-up is
 *                             drafted, 4 by default
 *
 * Outreach never goes through Resend: its policy forbids unsolicited email,
 * and the site's own password resets depend on that account staying in good
 * standing. It needs a real mailbox instead.
 */

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email) && adminEmails().includes(email!.toLowerCase());
}

export interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
}

export function smtpSettings(): SmtpSettings | null {
  const host = process.env.OUTREACH_SMTP_HOST?.trim();
  const user = process.env.OUTREACH_SMTP_USER?.trim();
  const pass = process.env.OUTREACH_SMTP_PASS?.trim();
  if (!host || !user || !pass) return null;
  return { host, user, pass, port: envPositiveInt(process.env.OUTREACH_SMTP_PORT, 465) };
}

export const fromEmail = () => envString(process.env.OUTREACH_FROM_EMAIL, "hello@allcess.com");
export const fromName = () => envString(process.env.OUTREACH_FROM_NAME, "Ayaz from Allcess");
export const dailyLimit = () => envPositiveInt(process.env.OUTREACH_DAILY_LIMIT, 10);
export const followUpDays = () => envPositiveInt(process.env.OUTREACH_FOLLOW_UP_DAYS, 4);

function parseHours(value: string | undefined, fallback: [number, number]): [number, number] {
  const match = /^(\d{1,2})-(\d{1,2})$/.exec(value?.trim() ?? "");
  if (match) {
    const start = Number(match[1]);
    const end = Number(match[2]);
    if (start >= 0 && end <= 24 && start < end) return [start, end];
  }
  return fallback;
}

/** Countries whose emails go out in European working hours. */
const EUROPE = new Set(["NL", "BE", "LU", "DE", "AT", "FR", "IE", "GB", "UK", "DK", "SE", "NO", "FI", "ES", "PT", "IT", "PL", "CH"]);

export type SendRegion = "us" | "europe";

export function regionOf(country: string | null | undefined): SendRegion {
  return EUROPE.has(country?.trim().toUpperCase() ?? "") ? "europe" : "us";
}

/**
 * Sending window in UTC hours, [start, end), for the recipient's region, so
 * an email lands in their working day:
 *   OUTREACH_SEND_HOURS_UTC         US and the rest, "13-21" by default
 *   OUTREACH_SEND_HOURS_UTC_EUROPE  Europe, "7-15" by default (8 to 4 in
 *                                   Amsterdam in winter, 9 to 5 in summer)
 */
export function sendWindowUtc(region: SendRegion = "us"): [number, number] {
  return region === "europe"
    ? parseHours(process.env.OUTREACH_SEND_HOURS_UTC_EUROPE, [7, 15])
    : parseHours(process.env.OUTREACH_SEND_HOURS_UTC, [13, 21]);
}

export function inSendWindow(now: Date = new Date(), region: SendRegion = "us"): boolean {
  const [start, end] = sendWindowUtc(region);
  const hour = now.getUTCHours();
  return hour >= start && hour < end;
}

/** Whether any region's window is open right now. */
export function anySendWindowOpen(now: Date = new Date()): boolean {
  return inSendWindow(now, "us") || inSendWindow(now, "europe");
}

export { PROSPECT_PAGE_CAP, OUTREACH_OWNER_EMAIL } from "@/lib/outreach/constants";
