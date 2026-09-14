import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { passwordSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { consumeVerificationToken } from "@/lib/verification-token";
import { sendPasswordChangedAlert } from "@/lib/email";
import { checkBreachedPassword, BREACHED_PASSWORD_MESSAGE } from "@/lib/breached-password";

const schema = z.object({
  token: z.string().min(1, "Missing reset token"),
  password: passwordSchema,
});

/**
 * Completes a password reset. The emailed token is proof of control of the
 * inbox, so no session is required, but it is single-use and expires in an
 * hour. Succeeding bumps `sessionsVersion`, which drops every existing
 * session — if someone else was in the account, this is what removes them.
 */
export async function POST(req: Request) {
  if (!rateLimit(`reset-password:${clientIp(req)}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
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

  // Screened before the token is consumed. Rejecting the password after
  // burning a single-use link would force the user to request a whole new
  // email just because they picked a breached password.
  const breach = await checkBreachedPassword(parsed.data.password);
  if (breach.breached) {
    return NextResponse.json({ error: BREACHED_PASSWORD_MESSAGE }, { status: 400 });
  }

  const consumed = await consumeVerificationToken(parsed.data.token, "PASSWORD_RESET");
  if (!consumed) {
    return NextResponse.json(
      { error: "That reset link is invalid or has expired. Request a new one." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id: consumed.userId } });
  if (!user) {
    return NextResponse.json(
      { error: "That reset link is invalid or has expired. Request a new one." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      sessionsVersion: { increment: 1 },
      // Following a link proves they can read the inbox, so the address is
      // verified as a side effect.
      emailVerified: user.emailVerified ?? new Date(),
    },
  });

  await sendPasswordChangedAlert(user.email);

  return NextResponse.json({ ok: true });
}
