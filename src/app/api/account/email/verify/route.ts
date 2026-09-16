import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site-meta";
import { rateLimit } from "@/lib/rate-limit";
import { emailConfigured } from "@/lib/email";
import { sendEmailVerificationLink } from "@/lib/email-verification";
import { consumeVerificationToken } from "@/lib/verification-token";

/**
 * Confirms the address someone signed up with.
 *
 * Unauthenticated on purpose: opening the link is the proof, and requiring a
 * live session would break confirming from a phone. The token is single-use,
 * tied to one account, and dies after a day.
 */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const consumed = await consumeVerificationToken(token, "EMAIL_VERIFICATION");
  if (!consumed) {
    return NextResponse.redirect(`${SITE_URL}/dashboard?verify=invalid`);
  }

  const user = await prisma.user.findUnique({
    where: { id: consumed.userId },
    select: { id: true, email: true, emailVerified: true },
  });
  // A stale link, from before the address was changed, proves nothing about
  // the address on the account now.
  if (!user || user.email.toLowerCase() !== consumed.target.toLowerCase()) {
    return NextResponse.redirect(`${SITE_URL}/dashboard?verify=invalid`);
  }

  if (!user.emailVerified) {
    await prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } });
  }
  return NextResponse.redirect(`${SITE_URL}/dashboard?verify=confirmed`);
}

/** Sends the link again, for the banner's button. */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!rateLimit(`verify-email:${session.user.id}`, 3, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "We've sent that a few times already. Try again in an hour." },
      { status: 429 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, emailVerified: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }
  if (user.emailVerified) {
    return NextResponse.json({ ok: true });
  }
  if (!emailConfigured()) {
    return NextResponse.json(
      { error: "Email sending isn't set up yet, so the address can't be confirmed." },
      { status: 503 }
    );
  }

  await sendEmailVerificationLink(user.id, user.email);
  return NextResponse.json({ ok: true });
}
