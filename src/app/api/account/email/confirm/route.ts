import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { consumeVerificationToken } from "@/lib/verification-token";

function redirectTo(req: Request, path: string): NextResponse {
  return NextResponse.redirect(new URL(path, process.env.NEXT_PUBLIC_SITE_URL?.trim() || req.url));
}

/**
 * Opened from the link mailed to the *new* address. Deliberately unauthenticated
 * — proving control of the inbox is the point, and requiring a live session
 * would break the common case of confirming from a phone or another browser.
 * The token is single-use and expires in an hour.
 */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";

  const consumed = await consumeVerificationToken(token, "EMAIL_CHANGE");
  if (!consumed) {
    return redirectTo(req, "/settings?email=invalid");
  }

  const user = await prisma.user.findUnique({ where: { id: consumed.userId } });
  if (!user) {
    return redirectTo(req, "/settings?email=invalid");
  }

  // The address must still be the one the account is waiting on: if the user
  // changed their mind and started a different change, this stale link dies.
  if (user.pendingEmail?.toLowerCase() !== consumed.target.toLowerCase()) {
    return redirectTo(req, "/settings?email=invalid");
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        email: consumed.target,
        pendingEmail: null,
        emailVerified: new Date(),
        // The address is an identity, so moving it re-authenticates everyone:
        // any session opened before this point is dropped.
        sessionsVersion: { increment: 1 },
      },
    });
  } catch (err) {
    // Someone else claimed the address between the request and the click.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      await prisma.user.update({ where: { id: user.id }, data: { pendingEmail: null } });
      return redirectTo(req, "/settings?email=taken");
    }
    throw err;
  }

  return redirectTo(req, "/login?email=changed");
}
