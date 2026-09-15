import type { Page } from "puppeteer";

const MAX_URL_LENGTH = 2048;

/**
 * Finds the icon a site actually serves, from inside its own entry page.
 *
 * Every declared icon is tried in order of how good it will look at small
 * sizes, then the conventional /favicon.ico, and the first one the page can
 * really load as an image wins. Loading through `Image` rather than `fetch`
 * matters: icons often live on a CDN on another origin, where fetch is
 * blocked by CORS but an image loads normally.
 *
 * Returns null when nothing loads. Callers treat this as best effort; a site
 * without an icon is never a reason for a scan to fail.
 */
export async function discoverFaviconUrl(page: Page): Promise<string | null> {
  const found = await page.evaluate(async () => {
    const candidates: { href: string; score: number }[] = [];

    for (const link of Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel][href]"))) {
      const rels = link.rel.toLowerCase().split(/\s+/);
      const isIcon = rels.includes("icon");
      const isTouchIcon = rels.some((rel) => rel.startsWith("apple-touch-icon"));
      if (!isIcon && !isTouchIcon) continue;

      // link.href is already absolute, resolved against the page's base URL.
      if (!/^https?:/i.test(link.href)) continue;

      const sizes = (link.getAttribute("sizes") ?? "").toLowerCase();
      const largest =
        sizes === "any" ? 256 : Math.max(0, ...sizes.split(/\s+/).map((s) => parseInt(s, 10) || 0));
      const isSvg = (link.getAttribute("type") ?? "").includes("svg") || /\.svg(\?|$)/i.test(link.href);

      // Real favicons first: touch icons are opaque squares with their own
      // background, which look odd shrunk to 20 pixels. Then vector over
      // raster, then bigger over smaller.
      candidates.push({ href: link.href, score: (isIcon ? 1000 : 0) + (isSvg ? 500 : 0) + Math.min(largest, 256) });
    }

    candidates.sort((a, b) => b.score - a.score);
    candidates.push({ href: new URL("/favicon.ico", location.origin).href, score: -1 });

    const loads = (href: string) =>
      new Promise<boolean>((resolve) => {
        const img = new Image();
        const timer = setTimeout(() => resolve(false), 4000);
        img.onload = () => {
          clearTimeout(timer);
          resolve(img.naturalWidth > 0);
        };
        img.onerror = () => {
          clearTimeout(timer);
          resolve(false);
        };
        img.referrerPolicy = "no-referrer";
        img.src = href;
      });

    const tried = new Set<string>();
    for (const { href } of candidates) {
      if (tried.has(href)) continue;
      tried.add(href);
      if (await loads(href)) return href;
      if (tried.size >= 5) break;
    }
    return null;
  });

  if (!found || found.length > MAX_URL_LENGTH || !/^https?:\/\//i.test(found)) return null;
  return found;
}
