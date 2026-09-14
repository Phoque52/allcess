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

/** Bump when the Terms or Privacy text materially changes. */
export const LEGAL_LAST_UPDATED = "7 September 2026";
