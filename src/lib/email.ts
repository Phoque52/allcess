import { Resend } from "resend";
import { envString } from "@/lib/env";

/**
 * Transactional email, used only for account-security messages right now:
 * confirming an email change and warning the old address that a change was
 * requested.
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
    await resend.emails.send({ from: FROM, to, subject, html });
  } catch (err) {
    console.error(`[email] failed to send "${subject}" to ${to}`, err);
  }
}

function layout(heading: string, body: string): string {
  return `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#15181C;line-height:1.5;max-width:520px">
  <p style="font-size:13px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#FF5A1F;margin:0 0 8px">Allcess</p>
  <h1 style="font-size:20px;margin:0 0 16px">${heading}</h1>
  ${body}
  <p style="margin-top:32px;padding-top:16px;border-top:1px solid #DCDFE3;font-size:12px;color:#6b7280">
    If you didn't request this, you can ignore this email — nothing changes unless the link above is used.
  </p>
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
       <p style="margin:0 0 20px"><a href="${confirmUrl}" style="display:inline-block;background:#FF5A1F;color:#fff;text-decoration:none;padding:10px 18px;font-weight:600">Confirm email address</a></p>
       <p style="margin:0;font-size:12px;color:#6b7280;word-break:break-all">Or paste this into your browser: ${confirmUrl}</p>`
    )
  );
}

export async function sendEmailChangeAlert(to: string, newEmail: string): Promise<void> {
  await send(
    to,
    "Someone requested an email change on your Allcess account",
    layout(
      "Email change requested",
      `<p style="margin:0 0 12px">A change of the email address on your Allcess account to <strong>${newEmail}</strong> was requested, and we've sent a confirmation link to that address.</p>
       <p style="margin:0">Your current address stays active until the new one is confirmed. If this wasn't you, change your password now — whoever did this has access to your account.</p>`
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
       <p style="margin:0 0 20px"><a href="${resetUrl}" style="display:inline-block;background:#FF5A1F;color:#fff;text-decoration:none;padding:10px 18px;font-weight:600">Choose a new password</a></p>
       <p style="margin:0 0 20px;font-size:12px;color:#6b7280;word-break:break-all">Or paste this into your browser: ${resetUrl}</p>
       <p style="margin:0">Resetting your password signs you out everywhere else.</p>`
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
