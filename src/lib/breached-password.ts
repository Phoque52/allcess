import { createHash } from "crypto";

/**
 * Screens a password against Have I Been Pwned's corpus of breached
 * credentials, which NIST SP 800-63B requires for any password being set.
 *
 * Uses their k-anonymity range API: we SHA-1 the password locally and send
 * only the first five hex characters of the hash. HIBP returns every suffix
 * sharing that prefix (typically several hundred) and the match is decided
 * here. The password never leaves this process, and the prefix alone is
 * shared by hundreds of thousands of distinct passwords, so it identifies
 * nothing.
 */

const API = "https://api.pwnedpasswords.com/range";
const TIMEOUT_MS = 2500;

export interface BreachCheck {
  breached: boolean;
  /** How many times it appears across known breaches, 0 when clean or unknown. */
  count: number;
  /** True when the lookup itself failed, so the result is "unknown", not "clean". */
  unavailable: boolean;
}

export async function checkBreachedPassword(password: string): Promise<BreachCheck> {
  const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(`${API}/${prefix}`, {
      // Pads the response with random entries so its size can't hint at how
      // many real matches the prefix had.
      headers: { "Add-Padding": "true", "User-Agent": "Allcess-Accessibility-Scanner" },
      signal: controller.signal,
      cache: "no-store",
    }).finally(() => clearTimeout(timer));

    if (!res.ok) return { breached: false, count: 0, unavailable: true };

    const body = await res.text();
    for (const line of body.split("\n")) {
      const [lineSuffix, countText] = line.trim().split(":");
      if (lineSuffix !== suffix) continue;
      const count = Number(countText);
      // Padding entries are returned with a count of 0 and must be ignored.
      if (!Number.isFinite(count) || count === 0) continue;
      return { breached: true, count, unavailable: false };
    }
    return { breached: false, count: 0, unavailable: false };
  } catch {
    // Deliberately fails open. If HIBP is unreachable, blocking every signup
    // and password reset would turn their outage into ours, and this check
    // is defence in depth on top of the length and common-password rules.
    return { breached: false, count: 0, unavailable: true };
  }
}

export const BREACHED_PASSWORD_MESSAGE =
  "This password has appeared in a known data breach, so it isn't safe to use. Please choose a different one.";
