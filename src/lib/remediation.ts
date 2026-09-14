import type { Platform } from "@prisma/client";

interface RuleRemediation {
  /** Code-level fix, platform-agnostic. Always shown when a rule has an entry. */
  generic: string;
  /** Shown in addition to `generic` when the scan detected this platform. */
  shopify?: string;
  woocommerce?: string;
}

/**
 * Deeper "how to actually fix it" guidance for the rules that account for
 * most real-world violations (missing alt text, unlabeled buttons/links,
 * contrast, missing landmarks, heading structure — consistently the top
 * offenders in things like the WebAIM Million study). Rules not listed
 * here still get their plain-English description and the Deque link; they
 * just don't have this deeper layer yet.
 */
const REMEDIATION: Record<string, RuleRemediation> = {
  "image-alt": {
    generic:
      'Add a descriptive alt attribute: <img src="..." alt="Red leather wallet, front view">. If the image is purely decorative, use alt="" so screen readers skip it instead of announcing the filename.',
    shopify:
      "Product images are usually rendered in product-card.liquid or media-gallery.liquid — use alt=\"{{ image.alt | default: product.title }}\" so it pulls from the alt text set per image in Shopify admin (Products > [product] > Images).",
    woocommerce:
      'WooCommerce pulls alt text from the media library. Edit each product image and fill in "Alternative Text" — most themes render it automatically once it\'s set, so this is usually a content gap, not a code bug.',
  },
  "link-name": {
    generic:
      'Give the link visible or screen-reader-only text describing where it goes, e.g. <a href="/cart"><span class="sr-only">View cart</span><svg>...</svg></a> instead of an icon with no text at all.',
    shopify:
      'Icon-only links (cart, search, account) usually live in header.liquid or icon-*.liquid snippets — wrap the icon with a class="visually-hidden" span, a utility class most Shopify themes already ship.',
    woocommerce:
      "Icon links are often added in the theme's header template or a menu walker — add text wrapped in the .screen-reader-text class that WordPress core already includes in most themes.",
  },
  "button-name": {
    generic:
      'Buttons need visible text or an aria-label: <button aria-label="Close menu"><svg>...</svg></button>.',
    shopify:
      'Common culprits are the mobile menu toggle and icon "Add to cart" buttons in header.liquid or product-form.liquid — add aria-label="..." directly on the <button> tag.',
    woocommerce:
      "Check the add-to-cart button template (add-to-cart/button.php if your theme overrides it) and any AJAX \"quick view\" buttons added by the theme or a plugin.",
  },
  label: {
    generic:
      'Every input needs a linked label: <label for="email">Email</label><input id="email">, or wrap the input inside the label.',
    shopify:
      "The newsletter signup and search forms are frequent offenders — check newsletter.liquid and predictive-search.liquid. Hide labels visually with .visually-hidden rather than removing them.",
    woocommerce:
      "Check that woocommerce_form_field() calls on checkout aren't passing 'label' => false, and that no theme CSS sets display:none on the actual <label> element.",
  },
  "color-contrast": {
    generic:
      "Increase contrast between text and its background to at least 4.5:1 (3:1 for large or bold text) by darkening the text or lightening the background.",
    shopify:
      'This is almost always a theme color-scheme setting — check Theme settings > Colors in Shopify admin. Light gray "secondary text" settings are the most common cause.',
    woocommerce:
      'Check your theme\'s Customizer color settings, and specifically WooCommerce\'s "sale" and "out of stock" badges, which many themes style with low-contrast colors by default.',
  },
  "html-has-lang": {
    generic: 'Add a language attribute to the page: <html lang="en">.',
    shopify:
      "Shopify sets this automatically via {{ request.locale.iso_code }} in theme.liquid — if it's missing, check that tag wasn't accidentally removed.",
    woocommerce:
      "WordPress sets this via language_attributes() in header.php — check the theme hasn't hardcoded a plain <html> tag instead.",
  },
  "document-title": {
    generic: "Give every page a unique, descriptive <title>.",
    shopify: "Check that {{ page_title }} in theme.liquid's <title> tag wasn't overridden with a static string.",
    woocommerce:
      "Most themes rely on an SEO plugin (Yoast, RankMath) or wp_title() to fill this in — check that the plugin's page-specific title field is actually populated.",
  },
  list: {
    generic: "Wrap list items in a real <ul>/<ol> with only <li> children, not <div>s styled to look like a list.",
    shopify:
      "Collection grids and menus should use <ul><li> — check collection-list.liquid or main-list-collections.liquid if items were converted to <div>s for styling.",
    woocommerce:
      'WooCommerce already outputs <ul class="products"><li> for product grids — if it\'s broken, a theme override of content-product.php likely dropped the wrapping tags.',
  },
  listitem: {
    generic: "Make sure every <li> has a <ul> or <ol> as its direct parent — not a <div> wrapper in between.",
    shopify: "Check collection-list.liquid or the theme's grid snippet for a stray wrapping <div> between the list and its items.",
    woocommerce: "Check content-product.php overrides for a wrapping <div> that broke the <ul>/<li> parent-child relationship.",
  },
  region: {
    generic:
      'Wrap major sections in landmark elements — <header>, <nav>, <main>, <footer> — or role="region" with an aria-label if nothing else fits.',
    shopify:
      "Check theme.liquid for a <main id=\"MainContent\"> wrapper around {{ content_for_layout }} — custom sections are sometimes added directly to <body> instead.",
    woocommerce:
      "Check header.php / footer.php for proper <header>/<footer> tags, and that the main loop sits inside a <main> element.",
  },
  "page-has-heading-one": {
    generic: "Every page needs exactly one visible <h1> describing its main content.",
    shopify:
      "Product and collection titles usually come from {{ product.title }} / {{ collection.title }} — check they weren't changed to a <div> or <span> purely for styling.",
    woocommerce:
      "The shop/product title comes from the_title() or woocommerce_page_title() — check the theme hasn't demoted it to an <h2> for visual reasons alone.",
  },
  "heading-order": {
    generic:
      "Headings should step down one level at a time (h1 → h2 → h3), never skip a level just to get a smaller font — use CSS for size instead.",
    shopify:
      "Usually a section/block that used h3 or h4 purely because it \"looked right\" — fix the tag in that section's Liquid file, not the class.",
    woocommerce:
      "Check widget titles in sidebars and footers — many theme widgets default to h4/h5 regardless of what precedes them on the page.",
  },
  "duplicate-id": {
    generic: "Every id in the page must be unique. Find the repeated id and rename one occurrence.",
    shopify:
      'Common when the same section (e.g. "featured product") is added to a page twice — check for hardcoded id="..." values in a custom snippet instead of Shopify\'s auto-generated section IDs.',
    woocommerce:
      'Often caused by a plugin and the theme both rendering an element with the same id (e.g. two "search-form" ids) — check for duplicate widget instances.',
  },
  "frame-title": {
    generic: 'Add a title describing the embedded content: <iframe title="Store location map" src="...">.',
    shopify: "Usually a video embed block or the checkout iframe — check the relevant section's Liquid file for the <iframe> tag.",
    woocommerce:
      "Usually a payment gateway iframe (PayPal, Stripe) or an embedded video block — check whether your gateway plugin lets you set a custom iframe title.",
  },
  "input-button-name": {
    generic: 'Give the input a visible value or aria-label: <input type="submit" value="Search"> or aria-label="Search".',
    shopify: "Check predictive-search.liquid and the newsletter form for icon-only search/submit inputs missing aria-label.",
    woocommerce:
      'The "Apply coupon" and quantity-update inputs on the cart page are common culprits — check cart/cart.php if your theme overrides it.',
  },
  "form-field-multiple-labels": {
    generic: "Remove the extra label so each field has exactly one — usually one is visible and one was added redundantly.",
    shopify:
      "Often happens when a theme adds both a visible label and a Liquid-generated hidden one for the same field — check for two <label for=\"...\"> pointing at the same input id.",
    woocommerce:
      "Common on checkout when a plugin adds a placeholder-label pattern that duplicates WooCommerce's own field label — check checkout/form-billing.php overrides.",
  },
  "aria-allowed-attr": {
    generic:
      "Remove ARIA attributes that aren't valid for this element's role. When unsure, remove the ARIA rather than guess — incorrect ARIA is often worse than none.",
    shopify: "Usually introduced by a customized dropdown or accordion snippet — compare it against the ARIA Authoring Practices pattern for that widget.",
    woocommerce: "Often added by a plugin-supplied widget (reviews, size guide) — try disabling the plugin's custom markup to confirm the source.",
  },
  "aria-required-attr": {
    generic: "Add the ARIA attribute this role requires — e.g. a role=\"checkbox\" needs aria-checked.",
    shopify: "Usually a custom dropdown/accordion snippet missing an attribute its role needs — check against the ARIA Authoring Practices pattern.",
    woocommerce: "Often a plugin-supplied interactive widget — check the plugin's changelog for known accessibility fixes before patching it yourself.",
  },
  "aria-roles": {
    generic: "Use a valid ARIA role, or remove it if the native HTML element already implies the right role.",
    shopify: "Check for a typo'd or outdated role value in a custom section — many are copy-pasted from older ARIA drafts.",
    woocommerce: "Check plugin-added widgets first; a valid-looking role from an older ARIA spec version is a common cause.",
  },
  "meta-viewport": {
    generic: "Remove user-scalable=no and maximum-scale restrictions from the viewport meta tag so people can pinch-zoom.",
    shopify: "Check the <meta name=\"viewport\"> tag in theme.liquid — default Shopify themes don't restrict zoom, so this is usually a customization worth reverting.",
    woocommerce: "Check header.php for a hardcoded viewport tag; some page builder plugins (Elementor, Divi) inject their own restrictive version.",
  },
};

export function getRemediation(
  ruleId: string,
  platform: Platform | null
): { generic: string; platformNote?: string } | null {
  const entry = REMEDIATION[ruleId];
  if (!entry) return null;

  const platformNote =
    platform === "SHOPIFY" ? entry.shopify : platform === "WOOCOMMERCE" ? entry.woocommerce : undefined;

  return { generic: entry.generic, platformNote };
}
