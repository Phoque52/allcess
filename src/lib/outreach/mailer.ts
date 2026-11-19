import "server-only";
import nodemailer from "nodemailer";
import { fromEmail, fromName, smtpSettings } from "@/lib/outreach/config";
import { getMailbox, sendViaZoho } from "@/lib/outreach/zoho";

export interface OutgoingMessage {
  to: string;
  subject: string;
  text: string;
  unsubscribeUrl: string;
  oneClickUnsubscribeUrl: string;
  /** Message-ID of an earlier email in the same thread, so a follow-up threads under it. */
  inReplyTo?: string | null;
  /** The provider's id for that earlier email, for sending through the API. */
  replyToProviderId?: string | null;
}

export type SendResult =
  | { ok: true; messageId: string | null; providerId: string | null }
  | { ok: false; permanent: boolean; error: string };

/** Whether anything is set up to send with: the connected mailbox, or SMTP. */
export async function mailerReady(): Promise<boolean> {
  return Boolean((await getMailbox()) || smtpSettings());
}

/**
 * Sends one outreach email: through the connected Zoho mailbox's API when
 * there is one (Railway blocks SMTP on smaller plans), otherwise over SMTP.
 */
export async function sendOutreachMessage(message: OutgoingMessage): Promise<SendResult> {
  const mailbox = await getMailbox();
  if (!mailbox) return sendOverSmtp(message);
  try {
    const result = await sendViaZoho(mailbox, {
      to: message.to,
      subject: message.subject,
      text: message.text,
      replyTo: message.replyToProviderId,
    });
    // Bounces come back to the inbox as messages, not as API errors, so
    // nothing here is treated as a permanent failure.
    return result.ok
      ? { ok: true, messageId: result.messageId, providerId: result.providerId }
      : { ok: false, permanent: false, error: result.error };
  } catch (err) {
    return { ok: false, permanent: false, error: (err as Error).message ?? String(err) };
  }
}

/**
 * Sends one outreach email through the mailbox's own SMTP server, so it
 * leaves with that mailbox's SPF and DKIM signature, exactly like a message
 * typed in its webmail.
 *
 * Plain text only, and with List-Unsubscribe plus List-Unsubscribe-Post
 * (RFC 8058): Gmail and Yahoo show their own "Unsubscribe" button for it,
 * which people use instead of "Report spam".
 */
async function sendOverSmtp(message: OutgoingMessage): Promise<SendResult> {
  const smtp = smtpSettings();
  if (!smtp) return { ok: false, permanent: false, error: "No mailbox is set up (OUTREACH_SMTP_*)." };

  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
    // Where the port is blocked the connection just hangs: give up quickly.
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });

  try {
    const info = await transport.sendMail({
      from: { name: fromName(), address: fromEmail() },
      to: message.to,
      replyTo: fromEmail(),
      subject: message.subject,
      text: message.text,
      inReplyTo: message.inReplyTo ?? undefined,
      references: message.inReplyTo ?? undefined,
      headers: {
        "List-Unsubscribe": `<${message.oneClickUnsubscribeUrl}>, <mailto:${fromEmail()}?subject=unsubscribe>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    return { ok: true, messageId: info.messageId, providerId: null };
  } catch (err) {
    const e = err as { responseCode?: number; message?: string };
    // 550/551/553 and friends: the address doesn't exist or is refused for
    // good. Retrying those only hurts the mailbox's reputation.
    const permanent = typeof e.responseCode === "number" && e.responseCode >= 550 && e.responseCode < 560;
    return { ok: false, permanent, error: e.message ?? String(err) };
  } finally {
    transport.close();
  }
}
