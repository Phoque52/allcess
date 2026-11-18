import "server-only";
import nodemailer from "nodemailer";
import { fromEmail, fromName, smtpSettings } from "@/lib/outreach/config";

export interface OutgoingMessage {
  to: string;
  subject: string;
  text: string;
  unsubscribeUrl: string;
  oneClickUnsubscribeUrl: string;
  /** Message-ID of an earlier email in the same thread, so a follow-up threads under it. */
  inReplyTo?: string | null;
}

export type SendResult =
  | { ok: true; messageId: string }
  | { ok: false; permanent: boolean; error: string };

/**
 * Sends one outreach email through the mailbox's own SMTP server, so it
 * leaves with that mailbox's SPF and DKIM signature, exactly like a message
 * typed in its webmail.
 *
 * Plain text only, and with List-Unsubscribe plus List-Unsubscribe-Post
 * (RFC 8058): Gmail and Yahoo show their own "Unsubscribe" button for it,
 * which people use instead of "Report spam".
 */
export async function sendOutreachMessage(message: OutgoingMessage): Promise<SendResult> {
  const smtp = smtpSettings();
  if (!smtp) return { ok: false, permanent: false, error: "No mailbox is set up (OUTREACH_SMTP_*)." };

  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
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
    return { ok: true, messageId: info.messageId };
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
