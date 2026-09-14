import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns/promises";

/**
 * SSRF guard. The scanner fetches whatever URL a signed-in user gives it,
 * from inside the hosting network, so an address that points back inward
 * (localhost, the private network, cloud metadata) has to be refused before
 * anything requests it.
 *
 * Kept out of validations.ts on purpose: this needs node:dns and node:net,
 * and a form component importing a zod schema from there would drag both
 * into the browser bundle and fail the build.
 *
 * Known gap, not closed here: this checks what a hostname resolves to when
 * we look, but Chrome resolves it again when it navigates, and follows
 * redirects and iframes on its own. A public page that redirects to an
 * internal address, or DNS that changes answer between the two lookups,
 * gets past it. Closing that means checking resolved addresses inside
 * Puppeteer's request interception for every navigation request.
 */
const blocked = new BlockList();

// IPv4
blocked.addSubnet("0.0.0.0", 8, "ipv4"); // "this network", includes 0.0.0.0
blocked.addSubnet("10.0.0.0", 8, "ipv4"); // private
blocked.addSubnet("100.64.0.0", 10, "ipv4"); // carrier-grade NAT, used inside some clouds
blocked.addSubnet("127.0.0.0", 8, "ipv4"); // loopback
blocked.addSubnet("169.254.0.0", 16, "ipv4"); // link-local, including 169.254.169.254 metadata
blocked.addSubnet("172.16.0.0", 12, "ipv4"); // private
blocked.addSubnet("192.0.0.0", 24, "ipv4"); // IETF protocol assignments
blocked.addSubnet("192.168.0.0", 16, "ipv4"); // private
blocked.addSubnet("198.18.0.0", 15, "ipv4"); // benchmarking
blocked.addSubnet("224.0.0.0", 4, "ipv4"); // multicast
blocked.addSubnet("240.0.0.0", 4, "ipv4"); // reserved, including broadcast

// IPv6. BlockList also matches IPv4-mapped forms (::ffff:127.0.0.1)
// against the IPv4 rules above.
blocked.addAddress("::", "ipv6"); // unspecified
blocked.addAddress("::1", "ipv6"); // loopback
blocked.addSubnet("fc00::", 7, "ipv6"); // unique local; Railway's private network lives here
blocked.addSubnet("fe80::", 10, "ipv6"); // link-local
blocked.addSubnet("ff00::", 8, "ipv6"); // multicast

// Names that only ever mean something inside a network.
const INTERNAL_SUFFIXES = [".localhost", ".local", ".internal", ".localdomain", ".home.arpa", ".lan"];

function bare(hostname: string): string {
  // WHATWG URL keeps the brackets on IPv6 hosts ("[::1]"), so the previous
  // check, comparing against "::1", never matched and let loopback through.
  return hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
}

function isBlockedAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return blocked.check(address, "ipv4");
  if (family === 6) return blocked.check(address, "ipv6");
  return false;
}

/** The literal hostname alone: names and IP addresses, no DNS. Cheap enough to run on every crawled link. */
export function isBlockedHost(hostname: string): boolean {
  const host = bare(hostname);
  if (host === "localhost") return true;
  if (INTERNAL_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;
  return isBlockedAddress(host);
}

/** Whether any address the hostname resolves to right now is internal. */
async function resolvesToBlockedAddress(hostname: string): Promise<boolean> {
  const host = bare(hostname);
  if (isIP(host)) return isBlockedAddress(host);
  try {
    const addresses = await lookup(host, { all: true, verbatim: true });
    return addresses.some(({ address }) => isBlockedAddress(address));
  } catch {
    // Doesn't resolve at all, so there is nothing to reach. The caller's own
    // request fails normally and reports it.
    return false;
  }
}

/** Both checks, for a URL about to be fetched on a user's behalf. */
export async function isSafeToFetch(url: string): Promise<boolean> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
  if (isBlockedHost(parsed.hostname)) return false;
  return !(await resolvesToBlockedAddress(parsed.hostname));
}
