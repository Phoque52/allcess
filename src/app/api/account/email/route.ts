import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changeEmailSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { createVerificationToken } from "@/lib/verification-token";
import {
  sendEmailChangeAlert,
  sendEmailChangeVerification,
  emailConfigured,
  logLinkInDev,
} from "@/lib/email";

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/**
 * Starts an email change. Nothing moves yet: the address is parked in
 * `pendingEmail` and only becomes the account's real address once the link
 * sent to it is opened. The current address is told what happened, so
 * hijacking an open session isn't enough to quietly walk off with the account.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!rateLimit(`email-change:${session.user.id}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many email change requests. Try again later." },
      { status: 429 }
    );
  }
  if (!rateLimit(`email-change-ip:${clientIp(req)}`, 15, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many email change requests. Try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = changeEmailSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  if (!user.passwordHash) {
    return NextResponse.json(
      { error: "This account signs in with Google. Change your email with Google instead." },
      { status: 400 }
    );
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Password is incorrect." }, { status: 400 });
  }

  const newEmail = parsed.data.newEmail.toLowerCase();
  if (newEmail === user.email.toLowerCase()) {
    return NextResponse.json(
      { error: "That's already the email on this account." },
      { status: 400 }
    );
  }

  const taken = await prisma.user.findUnique({ where: { email: newEmail } });
  if (taken) {
    return NextResponse.json({ error: "That email is already in use." }, { status: 409 });
  }

  if (!emailConfigured()) {
    return NextResponse.json(
      { error: "Email sending isn't configured yet, so the address can't be verified." },
      { status: 503 }
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { pendingEmail: newEmail },
  });

  const token = await createVerificationToken({
    userId: user.id,
    purpose: "EMAIL_CHANGE",
    target: newEmail,
  });

  const confirmUrl = `${siteUrl()}/api/account/email/confirm?token=${encodeURIComponent(token)}`;
  logLinkInDev("email change confirmation link", confirmUrl);
  await sendEmailChangeVerification(newEmail, confirmUrl);
  await sendEmailChangeAlert(user.email, newEmail);

  return NextResponse.json({ ok: true, pendingEmail: newEmail });
}

/** Cancels an email change that hasn't been confirmed yet. */
export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { pendingEmail: null },
  });
  await prisma.verificationToken.deleteMany({
    where: { userId: session.user.id, purpose: "EMAIL_CHANGE" },
  });

  return NextResponse.json({ ok: true });
}
