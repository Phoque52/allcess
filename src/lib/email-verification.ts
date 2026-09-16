import { SITE_URL } from "@/lib/site-meta";
import { logLinkInDev, sendEmailVerification } from "@/lib/email";
import { createVerificationToken } from "@/lib/verification-token";

/**
 * Signup confirmation. Longer-lived than the security links: this one is read
 * whenever someone next opens their inbox, not in the middle of a task.
 */
export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

/** Emails a fresh confirmation link, which invalidates any earlier one. */
export async function sendEmailVerificationLink(userId: string, email: string): Promise<void> {
  const token = await createVerificationToken({
    userId,
    purpose: "EMAIL_VERIFICATION",
    target: email,
    ttlMs: EMAIL_VERIFICATION_TTL_MS,
  });
  const confirmUrl = `${SITE_URL}/api/account/email/verify?token=${encodeURIComponent(token)}`;
  logLinkInDev("email confirmation link", confirmUrl);
  await sendEmailVerification(email, confirmUrl);
}
