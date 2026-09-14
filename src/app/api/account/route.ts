import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProfileSchema } from "@/lib/validations";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  // Email deliberately isn't settable here — it goes through
  // /api/account/email, which requires the password and verifies the new
  // address before anything moves.
  const data: Prisma.UserUpdateInput = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.image !== undefined) data.image = parsed.data.image;
  if (parsed.data.emailNotifications !== undefined) {
    data.emailNotifications = parsed.data.emailNotifications;
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data,
    select: { id: true, name: true, email: true, image: true, emailNotifications: true },
  });
  return NextResponse.json(user);
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const inFlightScan = await prisma.scan.findFirst({
    where: { site: { userId: session.user.id }, status: { in: ["PENDING", "RUNNING"] } },
  });
  if (inFlightScan) {
    return NextResponse.json(
      { error: "Can't delete your account while a scan is running." },
      { status: 409 }
    );
  }

  // Cascades to Site -> Scan -> Violation via the schema's onDelete: Cascade.
  // The client signs itself out right after this succeeds, clearing the
  // session cookie — simpler and better-tested than mutating cookies from a
  // plain route handler.
  await prisma.user.delete({ where: { id: session.user.id } });

  return NextResponse.json({ ok: true });
}
