import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scanQueue } from "@/lib/scan-queue";
import { runScan } from "@/lib/scan-runner";

const bodySchema = z.object({ siteId: z.string().min(1) });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Scanning costs a real browser for minutes, and the results are emailed,
  // so it waits until the address on the account has been confirmed.
  const owner = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, emailVerified: true },
  });
  if (!owner?.emailVerified) {
    return NextResponse.json(
      { error: `Confirm your email address first. We sent a link to ${owner?.email ?? "your address"}.` },
      { status: 403 }
    );
  }

  // Ownership check: a user can only scan a site they added.
  const site = await prisma.site.findFirst({
    where: { id: parsed.data.siteId, userId: session.user.id },
  });
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  // The UI disables the button while a scan is in flight, but that's not
  // enforcement — a direct API call could otherwise queue unlimited
  // concurrent scans (and Puppeteer processes) for the same site.
  const inFlight = await prisma.scan.findFirst({
    where: { siteId: site.id, status: { in: ["PENDING", "RUNNING"] } },
  });
  if (inFlight) {
    return NextResponse.json(
      { error: "A scan is already running for this site.", scanId: inFlight.id },
      { status: 409 }
    );
  }

  const scan = await prisma.scan.create({
    data: { siteId: site.id, status: "PENDING" },
  });

  // Fire-and-forget: the queue runs this outside the request/response cycle.
  scanQueue.enqueue(() => runScan(scan.id));

  return NextResponse.json({ scanId: scan.id }, { status: 202 });
}
