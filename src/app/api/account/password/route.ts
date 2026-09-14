import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sendPasswordChangedAlert } from "@/lib/email";
import { checkBreachedPassword, BREACHED_PASSWORD_MESSAGE } from "@/lib/breached-password";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Throttled per account as well as per IP: the current-password check is an
  // online guessing oracle otherwise.
  if (!rateLimit(`password-change:${session.user.id}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 }
    );
  }
  if (!rateLimit(`password-change-ip:${clientIp(req)}`, 15, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(json);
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

  // Accounts created through Google have no password to verify against, so
  // they can't use this endpoint to set one — that would let anyone with a
  // hijacked Google session establish a second way in.
  if (!user.passwordHash) {
    return NextResponse.json(
      {
        error:
          "This account signs in with Google and has no password to change.",
      },
      { status: 400 }
    );
  }

  const valid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );
  if (!valid) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  if (parsed.data.currentPassword === parsed.data.newPassword) {
    return NextResponse.json(
      { error: "New password must be different from your current one." },
      { status: 400 }
    );
  }

  const breach = await checkBreachedPassword(parsed.data.newPassword);
  if (breach.breached) {
    return NextResponse.json({ error: BREACHED_PASSWORD_MESSAGE }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);

  // Bumping the counter invalidates every JWT issued before now, including
  // this browser's — the client signs back in right after.
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, sessionsVersion: { increment: 1 } },
  });

  await sendPasswordChangedAlert(user.email);

  return NextResponse.json({ ok: true, signedOutOtherSessions: true });
}
