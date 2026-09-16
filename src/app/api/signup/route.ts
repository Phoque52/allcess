import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { checkBreachedPassword, BREACHED_PASSWORD_MESSAGE } from "@/lib/breached-password";
import { sendEmailVerificationLink } from "@/lib/email-verification";

export async function POST(req: Request) {
  if (!rateLimit(`signup:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many signup attempts. Try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = signUpSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  // NIST SP 800-63B requires screening new passwords against known breach
  // corpora. Checked before the account is created so a rejected password
  // costs nothing.
  const breach = await checkBreachedPassword(parsed.data.password);
  if (breach.breached) {
    return NextResponse.json({ error: BREACHED_PASSWORD_MESSAGE }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  let user;
  try {
    user = await prisma.user.create({
      data: { email: parsed.data.email.toLowerCase(), passwordHash },
      select: { id: true, email: true },
    });
  } catch (err) {
    // Note: this tells an anonymous caller whether an address is registered.
    // Kept deliberately, because hiding it means someone who already has an
    // account gets a fake "check your email" and no way forward. The 5/hour
    // per-IP limit above is what stops it being used to enumerate in bulk.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }
    throw err;
  }

  // Best effort: a mail provider having a bad minute must not cost someone
  // their account. The banner inside the app can send the link again.
  await sendEmailVerificationLink(user.id, user.email).catch((err) =>
    console.error(`[email] couldn't send the confirmation link to ${user.email}`, err)
  );

  return NextResponse.json({ ok: true }, { status: 201 });
}
