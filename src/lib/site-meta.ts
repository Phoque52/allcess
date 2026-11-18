/**
 * Single source of truth for the details that appear in legal copy and
 * support links. Kept here rather than inline so a change of address or a
 * policy update doesn't mean hunting through pages.
 */
/**
 * `||` rather than `??` on purpose: an env var that is present but empty is
 * the common case in a .env file, and `??` would happily hand back "",
 * rendering a `mailto:` link with no address and no text.
 */
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hello@allcess.com";

/**
 * Jurisdiction named in the Terms. Set to where the business is actually
 * established — this one is a real legal choice, not a copy decision, and is
 * worth confirming with a lawyer before you take payments.
 */
export const LEGAL_JURISDICTION =
  process.env.NEXT_PUBLIC_LEGAL_JURISDICTION?.trim() || "Türkiye";

/**
 * The site's public address, without a trailing slash. Read as a literal
 * process.env.NEXT_PUBLIC_SITE_URL so Next can compile it into the build.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/+$/, "");

/**
 * The legal seller: who customers contract with and who Paddle, as merchant
 * of record, sells on behalf of. Paddle requires this exact name, never the
 * product name, in the Terms and the Privacy Policy.
 */
export const LEGAL_NAME = process.env.NEXT_PUBLIC_LEGAL_NAME?.trim() || "Ayaz Ata Türkmen";

/**
 * Postal address for legal and privacy contact, shown in the Privacy Policy.
 * Set in the environment rather than committed: for an individual seller it
 * may be a home address, and a business or virtual address can replace it
 * without a code change. Empty means it isn't shown.
 */
export const LEGAL_ADDRESS = process.env.NEXT_PUBLIC_LEGAL_ADDRESS?.trim() || "";

/** Days within which any payment can be refunded in full. Paddle accepts 14 to 90. */
export const REFUND_DAYS = 14;

/** Bump when the Terms, Privacy or Refund text materially changes. */
export const LEGAL_LAST_UPDATED = "19 November 2026";
