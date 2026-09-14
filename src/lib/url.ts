/** Hostname without a leading "www.", or null if the URL can't be parsed. */
export function getHostname(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * A small, well-known favicon service keyed by domain — no scraping or
 * extra backend needed, and it already degrades to a generic globe icon
 * server-side if a site has no favicon. We still handle onError ourselves
 * in <Favicon> in case the service itself is unreachable.
 */
export function faviconUrlFor(hostname: string, size = 64): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=${size}`;
}
