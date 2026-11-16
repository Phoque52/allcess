import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MAX_PAGES } from "@/lib/scan-limits";
import { PLANS, effectivePlan } from "@/lib/billing/plans";

export async function GET(_req: Request, { params }: { params: Promise<{ scanId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { scanId } = await params;

  const scan = await prisma.scan.findFirst({
    where: { id: scanId, site: { userId: session.user.id } },
    select: {
      id: true,
      siteId: true,
      status: true,
      issueCount: true,
      violationCount: true,
      criticalCount: true,
      seriousCount: true,
      moderateCount: true,
      minorCount: true,
      errorMessage: true,
      pagesFound: true,
      pagesScanned: true,
      truncated: true,
      site: { select: { user: { select: { plan: true, createdAt: true } } } },
    },
  });

  if (!scan) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // While a crawl is live, report which URL is on the bench right now and how
  // many pages we expect to finish, so the client can show real progress
  // instead of an indeterminate spinner.
  let currentUrl: string | null = null;
  if (scan.status === "RUNNING") {
    const inFlightPage = await prisma.scanPage.findFirst({
      where: { scanId: scan.id, status: "RUNNING" },
      orderBy: { id: "desc" },
      select: { url: true },
    });
    currentUrl = inFlightPage?.url ?? null;
  }

  // `pagesFound` keeps growing as the crawler discovers links, so the target
  // is whichever comes first: everything discovered, or the crawl cap.
  const { site, ...rest } = scan;
  const maxPages = Math.min(MAX_PAGES, PLANS[effectivePlan(site.user)].maxPagesPerScan);
  const pagesTarget = Math.min(scan.pagesFound ?? 0, maxPages) || null;

  return NextResponse.json({ ...rest, currentUrl, pagesTarget, maxPages });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ scanId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { scanId } = await params;
  const scan = await prisma.scan.findFirst({
    where: { id: scanId, site: { userId: session.user.id } },
  });
  if (!scan) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (scan.status === "PENDING" || scan.status === "RUNNING") {
    return NextResponse.json(
      { error: "Can't delete a scan while it's running." },
      { status: 409 }
    );
  }

  await prisma.scan.delete({ where: { id: scan.id } });

  return NextResponse.json({ ok: true });
}
