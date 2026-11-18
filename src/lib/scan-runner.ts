import puppeteer from "puppeteer";
import { AxePuppeteer } from "@axe-core/puppeteer";
import { Prisma, Severity } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { describeRule } from "@/lib/axe-rule-descriptions";
import { normalizeUrl } from "@/lib/validations";
import { isBlockedHost, isSafeToFetch } from "@/lib/url-safety";
import { detectPlatform } from "@/lib/platform-detection";
import { MAX_PAGES } from "@/lib/scan-limits";
import { CHROME_LAUNCH_OPTIONS } from "@/lib/chrome";
import { discoverFaviconUrl } from "@/lib/favicon-discovery";
import { notifyScheduledScanFinished } from "@/lib/scan-notifications";
import { PLANS, effectivePlan } from "@/lib/billing/plans";
import { OUTREACH_OWNER_EMAIL, PROSPECT_PAGE_CAP } from "@/lib/outreach/constants";

const NAVIGATION_TIMEOUT_MS = 30_000;
const ANALYSIS_TIMEOUT_MS = 30_000;

// A crawl stops once it hits whichever of these comes first, so one very
// large site can't turn a scan into an unbounded, server-hammering job.
//
// A page costs roughly 5 to 10 seconds: navigation, the fixed 2s settle for
// client-rendered markup, then the axe run. The budget is sized so that the
// page cap is what normally ends a crawl; at 15 minutes the clock would cut
// most 100-page scans short somewhere in the eighties, which would make the
// cap a number we advertise but rarely reach.
const SCAN_BUDGET_MS = 25 * 60 * 1000;

const NON_PAGE_EXTENSIONS = new Set([
  "pdf", "jpg", "jpeg", "png", "gif", "svg", "webp", "avif", "ico",
  "zip", "mp4", "mp3", "webm", "css", "js", "mjs", "json", "xml",
  "woff", "woff2", "ttf", "eot", "txt", "csv", "doc", "docx", "xls", "xlsx",
]);

function isLikelyPage(url: URL): boolean {
  const last = url.pathname.split("/").pop() ?? "";
  const dot = last.lastIndexOf(".");
  if (dot === -1) return true;
  return !NON_PAGE_EXTENSIONS.has(last.slice(dot + 1).toLowerCase());
}

function bareHost(hostname: string): string {
  return hostname.replace(/^www\./, "");
}

/**
 * How far a crawl may wander, derived from the entry URL's path.
 *
 * A root URL means the whole host, which is what a shop owner means by "my
 * site". A deeper URL means a section, and the crawl has to stay inside it.
 * Without this, a scan started at /WAI/demos/bad followed a homepage link
 * on its second page and spent 99 of its 100 pages elsewhere on w3.org,
 * reporting on content the person never asked about.
 *
 * Returns null when there is no path restriction.
 */
function crawlPathPrefix(url: URL): string | null {
  const path = url.pathname;
  if (path === "" || path === "/") return null;

  const segments = path.split("/");
  // A final segment carrying an extension is a file, so the section is the
  // directory holding it. Anything else is itself treated as a directory.
  if (segments[segments.length - 1].includes(".")) segments.pop();

  const dir = segments.join("/");
  return dir.endsWith("/") ? dir : `${dir}/`;
}

function isInCrawlScope(pathname: string, prefix: string | null): boolean {
  if (!prefix) return true;
  if (pathname.startsWith(prefix)) return true;
  // A link to the section's own directory, written without the trailing
  // slash, is still the section.
  return `${pathname}/` === prefix;
}

// Used only to decide whether we've already queued/scanned a page during
// this crawl. www.example.com/x and example.com/x are the same page for
// crawl purposes even though normalizeUrl (used for the Site's own stored
// URL and its per-user uniqueness check) intentionally leaves www alone.
function crawlDedupeKey(normalizedUrl: string): string {
  const u = new URL(normalizedUrl);
  return `${bareHost(u.hostname)}${u.pathname}${u.search}`;
}

export async function runScan(scanId: string): Promise<void> {
  // Claimed atomically rather than simply set to RUNNING. Queued scans are
  // re-enqueued when a server starts, and during a deploy the outgoing and
  // incoming servers overlap for a moment, so two processes can hold the same
  // scan id. Only the one whose update actually flips PENDING to RUNNING
  // crawls it; the other finds nothing to claim and stops here.
  const claimed = await prisma.scan.updateMany({
    where: { id: scanId, status: "PENDING" },
    data: { status: "RUNNING", startedAt: new Date() },
  });
  if (claimed.count === 0) return;

  const scan = await prisma.scan.findUniqueOrThrow({
    where: { id: scanId },
    include: { site: { include: { user: { select: { plan: true, createdAt: true, email: true } } } } },
  });
  // The plan's page cap, never more than the crawler's own hard limit.
  // Outreach scans of other people's stores stay small: enough pages for a
  // useful report, without leaning on a server whose owner didn't ask for it.
  const pageCap =
    scan.site.user.email === OUTREACH_OWNER_EMAIL
      ? PROSPECT_PAGE_CAP
      : Math.min(MAX_PAGES, PLANS[effectivePlan(scan.site.user)].maxPagesPerScan);

  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;
  const startedAt = Date.now();

  try {
    // Re-checked here, not just when the site was added: a hostname can be
    // pointed at an internal address long after it passed that check.
    if (!(await isSafeToFetch(scan.site.url))) {
      throw new UserFacingError("This site's address points to a private network, which we don't scan.");
    }

    browser = await puppeteer.launch(CHROME_LAUNCH_OPTIONS);

    const entryUrl = normalizeUrl(scan.site.url);
    const discovered = new Set<string>([crawlDedupeKey(entryUrl)]);
    const queue: string[] = [entryUrl];

    let crawlOrigin: string | null = null;
    let crawlPrefix: string | null = null;
    let scannedCount = 0;
    const aggregate = { violationCount: 0, criticalCount: 0, seriousCount: 0, moderateCount: 0, minorCount: 0 };
    // Distinct failing rules across the whole crawl. `violationCount` counts
    // every failing element, which is a much bigger number and a different
    // question: 166 unlabelled links in one list is 1 problem to fix, not 166.
    const failingRules = new Set<string>();

    while (queue.length > 0 && scannedCount < pageCap && Date.now() - startedAt < SCAN_BUDGET_MS) {
      const pageUrl = queue.shift()!;
      const page = await browser.newPage();
      page.setDefaultNavigationTimeout(NAVIGATION_TIMEOUT_MS);
      page.setDefaultTimeout(NAVIGATION_TIMEOUT_MS);

      const scanPage = await prisma.scanPage.create({
        data: { scanId, url: pageUrl, status: "RUNNING" },
      });

      try {
        await page.goto(pageUrl, { waitUntil: "networkidle2", timeout: NAVIGATION_TIMEOUT_MS });

        // Anchor the crawl's host and section to wherever the entry page
        // actually landed, since sites commonly redirect http -> https,
        // bare-domain -> www, or a bare directory to an index file on the
        // very first request.
        if (!crawlOrigin) {
          const landed = new URL(page.url());
          crawlOrigin = bareHost(landed.hostname);
          crawlPrefix = crawlPathPrefix(landed);
        }

        // Many modern sites (React/Vue storefronts included) render their
        // real navigation and content slightly after the network goes
        // idle, via client-side JS rather than more network requests.
        // Without this, we'd scan and link-discover from an incomplete
        // page. This doesn't fix true infinite-scroll feeds (content that
        // only appears after a scroll gesture), which is a real limit, not
        // a bug — nothing was crawlable there without simulating scrolling.
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Detected once, from the entry page, so remediation guidance can
        // be tailored instead of staying generic for every rule.
        if (scannedCount === 0) {
          const html = await page.content();
          await prisma.scan.update({
            where: { id: scanId },
            data: { platform: detectPlatform(html) },
          });
        }

        const results = await withTimeout(
          new AxePuppeteer(page).analyze(),
          ANALYSIS_TIMEOUT_MS,
          "This page took too long to analyze."
        );

        // One entry per affected element, not per rule. This list is the
        // single source of truth for both the counts below and the actual
        // Violation rows, so they can't drift apart again. Note this is the
        // size of the job, not the number of problems: the distinct-rule
        // count tracked in `failingRules` is what users are shown first.
        const nodeEntries = results.violations.flatMap((violation) =>
          violation.nodes.map((node) => ({ violation, node }))
        );

        const counts = countBySeverity(nodeEntries.map((e) => e.violation.impact));
        const violationCreates = nodeEntries.map(({ violation, node }) =>
          prisma.violation.create({
            data: {
              scanId,
              scanPageId: scanPage.id,
              ruleId: violation.id,
              impact: toSeverity(violation.impact),
              description: describeRule(violation.id, violation.help),
              helpUrl: violation.helpUrl,
              target: node.target as Prisma.InputJsonValue,
              html: node.html,
            },
          })
        );

        await prisma.$transaction([
          prisma.scanPage.update({
            where: { id: scanPage.id },
            data: {
              status: "COMPLETED",
              scannedAt: new Date(),
              violationCount: nodeEntries.length,
              ...counts,
            },
          }),
          ...violationCreates,
        ]);

        // After the page's results are saved, so looking for the icon can't
        // affect what axe saw. Best effort: a missing or slow icon never
        // fails a scan.
        if (scannedCount === 0) {
          const faviconUrl = await withTimeout(discoverFaviconUrl(page), 15_000, "favicon lookup timed out").catch(() => null);
          if (faviconUrl) {
            await prisma.site.update({ where: { id: scan.siteId }, data: { faviconUrl } }).catch(() => {});
          }
        }

        for (const { violation } of nodeEntries) failingRules.add(violation.id);
        aggregate.violationCount += nodeEntries.length;
        aggregate.criticalCount += counts.criticalCount;
        aggregate.seriousCount += counts.seriousCount;
        aggregate.moderateCount += counts.moderateCount;
        aggregate.minorCount += counts.minorCount;

        const hrefs = await page.$$eval("a[href]", (els) =>
          els.map((el) => el.getAttribute("href") ?? "")
        );
        for (const href of hrefs) {
          if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href)) continue;

          let resolved: URL;
          try {
            resolved = new URL(href, pageUrl);
          } catch {
            continue;
          }
          if (resolved.protocol !== "http:" && resolved.protocol !== "https:") continue;
          if (bareHost(resolved.hostname) !== crawlOrigin) continue;
          if (!isInCrawlScope(resolved.pathname, crawlPrefix)) continue;
          if (isBlockedHost(resolved.hostname)) continue;
          if (!isLikelyPage(resolved)) continue;

          const normalized = normalizeUrl(resolved.toString());
          const key = crawlDedupeKey(normalized);
          if (discovered.has(key)) continue;
          discovered.add(key);
          queue.push(normalized);
        }
      } catch (err) {
        await prisma.scanPage.update({
          where: { id: scanPage.id },
          data: { status: "FAILED", scannedAt: new Date(), errorMessage: toFriendlyErrorMessage(err) },
        });

        // If the site's entry point itself won't load, the whole scan is a
        // failure, not just one page of it.
        if (scannedCount === 0) throw err;
      } finally {
        await page.close().catch(() => {});
      }

      scannedCount++;

      // Written after every page so the dashboard's poll can show live
      // "N pages scanned so far" progress during a long crawl.
      await prisma.scan.update({
        where: { id: scanId },
        data: { pagesScanned: scannedCount, pagesFound: discovered.size },
      });
    }

    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        pagesFound: discovered.size,
        pagesScanned: scannedCount,
        truncated: queue.length > 0,
        issueCount: failingRules.size,
        ...aggregate,
      },
    });
  } catch (err) {
    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        errorMessage: toFriendlyErrorMessage(err),
      },
    });
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }

  if (scan.scheduled) await notifyScheduledScanFinished(scanId);
}

// Counts by affected element (node), not by rule — a rule that matches 10
// elements is 10 separate things to fix, and this must match the number of
// Violation rows actually created below, or the summary badges lie.
function countBySeverity(impacts: (string | null | undefined)[]) {
  const counts = { criticalCount: 0, seriousCount: 0, moderateCount: 0, minorCount: 0 };
  for (const impact of impacts) {
    switch (impact) {
      case "critical":
        counts.criticalCount++;
        break;
      case "serious":
        counts.seriousCount++;
        break;
      case "moderate":
        counts.moderateCount++;
        break;
      default:
        counts.minorCount++;
    }
  }
  return counts;
}

function toSeverity(impact: string | null | undefined): Severity {
  switch (impact) {
    case "critical":
      return Severity.CRITICAL;
    case "serious":
      return Severity.SERIOUS;
    case "moderate":
      return Severity.MODERATE;
    default:
      return Severity.MINOR;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);
}

/** An error whose message is already written for the person reading it. */
class UserFacingError extends Error {}

function toFriendlyErrorMessage(err: unknown): string {
  if (err instanceof UserFacingError) return err.message;
  const message = err instanceof Error ? err.message : String(err);

  if (message.includes("net::ERR_NAME_NOT_RESOLVED")) {
    return "We couldn't find that website. Double-check the URL and try again.";
  }
  if (message.includes("net::ERR_CONNECTION_REFUSED")) {
    return "The site refused the connection.";
  }
  if (message.includes("net::ERR_CONNECTION_TIMED_OUT") || message.toLowerCase().includes("timeout")) {
    return "The page took too long to load or finish loading. This can happen with very JavaScript-heavy pages.";
  }
  if (message.includes("net::")) {
    return "We couldn't load that page. Check that it's publicly accessible.";
  }

  return "Something went wrong while scanning this page.";
}
