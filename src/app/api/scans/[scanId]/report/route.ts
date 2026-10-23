import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderScanReportHtml } from "@/lib/report";
import { CHROME_LAUNCH_OPTIONS } from "@/lib/chrome";
import { isoDateInTimeZone, safeTimeZone } from "@/lib/datetime";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ scanId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { scanId } = await params;

  const scan = await prisma.scan.findFirst({
    where: { id: scanId, site: { userId: session.user.id } },
    include: {
      site: true,
      pages: { orderBy: [{ violationCount: "desc" }, { url: "asc" }], include: { violations: true } },
    },
  });

  if (!scan) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (scan.status !== "COMPLETED") {
    return NextResponse.json(
      { error: "A report is only available once the scan has completed." },
      { status: 400 }
    );
  }

  const timeZone = safeTimeZone(new URL(req.url).searchParams.get("tz"));
  const html = renderScanReportHtml(scan, timeZone);

  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;
  try {
    browser = await puppeteer.launch(CHROME_LAUNCH_OPTIONS);
    const page = await browser.newPage();
    // The report is self-contained HTML/CSS with no external resources, so
    // there's nothing to wait on beyond the DOM being parsed.
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    const pdf = await page.pdf({
      format: "a4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });

    const safeName = scan.site.name.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
    const dateStamp = isoDateInTimeZone(scan.completedAt ?? new Date(), timeZone);

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="accessibility-report-${safeName}-${dateStamp}.pdf"`,
      },
    });
  } catch (error) {
    // The visitor gets a short message; the cause goes to the server log so a
    // failure in production (Chrome missing, a timeout) can be diagnosed.
    console.error(`[report] PDF generation failed for scan ${scanId}:`, error);
    return NextResponse.json({ error: "Couldn't generate the report. Try again." }, { status: 500 });
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
