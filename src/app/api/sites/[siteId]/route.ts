import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateSiteScheduleSchema } from "@/lib/validations";
import { nextRunAt, type RecurringFrequency } from "@/lib/scheduler";
import { PLANS, effectivePlan } from "@/lib/billing/plans";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { siteId } = await params;
  const site = await prisma.site.findFirst({
    where: { id: siteId, userId: session.user.id },
  });
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const json = await req.json().catch(() => null);
  const parsed = updateSiteScheduleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { scanFrequency } = parsed.data;
  const owner = await prisma.user.findUnique({ where: { id: session.user.id }, select: { plan: true, createdAt: true } });
  const plan = owner ? effectivePlan(owner) : "FREE";
  if (!PLANS[plan].frequencies.includes(scanFrequency)) {
    return NextResponse.json(
      {
        error:
          plan === "FREE"
            ? "Automatic scans are part of the paid plans. Upgrade in Settings → Billing."
            : "Daily scans are part of the Agency plan. Upgrade in Settings → Billing.",
      },
      { status: 403 }
    );
  }
  const nextScanAt =
    scanFrequency === "NONE" ? null : nextRunAt(scanFrequency as RecurringFrequency);

  const updated = await prisma.site.update({
    where: { id: site.id },
    data: { scanFrequency, nextScanAt },
    select: { id: true, scanFrequency: true, nextScanAt: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { siteId } = await params;
  const site = await prisma.site.findFirst({
    where: { id: siteId, userId: session.user.id },
  });
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const inFlightScan = await prisma.scan.findFirst({
    where: { siteId: site.id, status: { in: ["PENDING", "RUNNING"] } },
  });
  if (inFlightScan) {
    return NextResponse.json(
      { error: "Can't delete a site while a scan is running." },
      { status: 409 }
    );
  }

  // Cascades to Scan -> Violation via the schema's onDelete: Cascade.
  await prisma.site.delete({ where: { id: site.id } });

  return NextResponse.json({ ok: true });
}
