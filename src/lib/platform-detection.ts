import { Platform } from "@prisma/client";

/**
 * Cheap, literal-signature detection from a page's raw HTML — no extra
 * requests, runs once per scan against the entry page. Good enough to tell
 * Shopify and WooCommerce apart from everything else; anything else
 * (custom-built sites, other platforms) falls back to OTHER and gets
 * generic remediation guidance instead of platform-specific guidance.
 */
export function detectPlatform(html: string): Platform {
  const lower = html.toLowerCase();

  if (
    lower.includes("cdn.shopify.com") ||
    lower.includes("shopify.theme") ||
    /window\.shopify\b/i.test(html)
  ) {
    return Platform.SHOPIFY;
  }

  if (lower.includes("woocommerce") || lower.includes("/plugins/woocommerce/")) {
    return Platform.WOOCOMMERCE;
  }

  return Platform.OTHER;
}

export function platformLabel(platform: Platform | null): string {
  switch (platform) {
    case "SHOPIFY":
      return "Shopify";
    case "WOOCOMMERCE":
      return "WooCommerce";
    case "OTHER":
      return "Not detected — showing generic guidance";
    default:
      return "Not yet detected";
  }
}
