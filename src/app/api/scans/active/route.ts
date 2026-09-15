import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * The signed-in person's scans that haven't finished yet. The scan alert
 * polls this and notices a scan finishing when it drops out of the list.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scans = await prisma.scan.findMany({
    where: { status: { in: ["PENDING", "RUNNING"] }, site: { userId: session.user.id } },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: { id: true, siteId: true, site: { select: { name: true } } },
  });

  return NextResponse.json({
    scans: scans.map((scan) => ({ id: scan.id, siteId: scan.siteId, siteName: scan.site.name })),
  });
}
