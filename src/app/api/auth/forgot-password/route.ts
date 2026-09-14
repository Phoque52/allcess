import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { createVerificationToken } from "@/lib/verification-token";
import { sendPasswordResetLink, logLinkInDev } from "@/lib/email";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/**
 * Starts a password reset.
 *
 * Always answers "if that address has an account, we've sent a link",
 * whether or not it does. Saying "no account found" would turn this endpoint
 * into a free membership oracle: anyone could test a list of addresses to
 * learn who uses the product.
 */
export async function POST(req: Request) {
  if (!rateLimit(`forgot-password:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Google-only accounts have no password to reset; sending them a link that
  // sets one would create a second way into an account they never asked for.
  if (user?.passwordHash) {
    // Rate limited per account too, so a known address can't be mail-bombed.
    if (rateLimit(`forgot-password-user:${user.id}`, 3, 60 * 60 * 1000)) {
      const token = await createVerificationToken({
        userId: user.id,
        purpose: "PASSWORD_RESET",
        target: user.email,
      });
      const resetUrl = `${siteUrl()}/reset-password?token=${encodeURIComponent(token)}`;
      logLinkInDev("password reset link", resetUrl);
      await sendPasswordResetLink(user.email, resetUrl);
    }
  }

  return NextResponse.json({ ok: true });
}
