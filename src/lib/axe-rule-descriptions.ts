/**
 * axe-core's own `help` text is written for developers ("Elements must have
 * sufficient color contrast"). Shop owners aren't developers, so the most
 * common rules get a plain-English translation here. Anything not in this
 * dictionary falls back to axe's help text — still not perfect, but never
 * blank.
 */
const DESCRIPTIONS: Record<string, string> = {
  "image-alt": "An image is missing a text description, so screen reader users can't tell what it shows.",
  "image-redundant-alt": "An image's text description just repeats nearby text, which is confusing for screen reader users.",
  "link-name": "A link has no text a screen reader can announce, so users can't tell where it goes.",
  "button-name": "A button has no accessible label, so screen reader users can't tell what it does.",
  "input-button-name": "A button-style input has no accessible label, so screen reader users can't tell what it does.",
  label: "A form field is missing a label, so users relying on a screen reader won't know what to enter.",
  "form-field-multiple-labels": "A form field has more than one label attached, which can confuse screen readers.",
  "html-has-lang": "The page doesn't declare its language, so screen readers may mispronounce the content.",
  "html-lang-valid": "The page declares a language code that isn't valid.",
  "document-title": "The page is missing a title, which makes it hard to identify in browser tabs and screen readers.",
  "color-contrast": "Some text doesn't have enough contrast with its background, making it hard to read for people with low vision.",
  list: "A list isn't marked up correctly, which can make screen readers announce its items incorrectly.",
  listitem: "A list item isn't inside a proper list container, which can confuse screen readers.",
  "dlitem": "A definition list item isn't structured correctly for screen readers.",
  "definition-list": "A definition list isn't structured correctly for screen readers.",
  "aria-hidden-focus": "A focusable element is hidden from screen readers, so keyboard users can land on something invisible.",
  "aria-allowed-attr": "An element uses an accessibility attribute that isn't valid for its role.",
  "aria-required-attr": "An element is missing an accessibility attribute that its role requires.",
  "aria-roles": "An element uses an accessibility role that doesn't exist or isn't valid.",
  "aria-valid-attr": "An element uses an accessibility attribute with an invalid name.",
  "aria-valid-attr-value": "An element uses an accessibility attribute with an invalid value.",
  "duplicate-id": "Multiple elements share the same ID, which can break screen reader navigation.",
  "duplicate-id-active": "Multiple interactive elements share the same ID, which can break keyboard and screen reader navigation.",
  "duplicate-id-aria": "Multiple elements referenced by accessibility attributes share the same ID.",
  "frame-title": "An embedded frame has no title, so screen reader users can't tell what it contains.",
  "meta-viewport": "The page blocks pinch-to-zoom, which makes it hard to use for people with low vision.",
  region: "Some content on the page isn't contained in a landmark region, making it harder for screen reader users to navigate.",
  "landmark-one-main": "The page doesn't have exactly one main content landmark, which makes navigation harder for screen reader users.",
  "page-has-heading-one": "The page has no top-level heading, making it harder for screen reader users to understand its structure.",
  "heading-order": "Headings on the page skip a level (e.g. jumping from a top heading to a sub-sub-heading), which can confuse screen reader navigation.",
  "empty-heading": "A heading has no text content, so it announces nothing to screen reader users.",
  tabindex: "An element has a tab order value greater than zero, which can create a confusing keyboard navigation order.",
  "video-caption": "A video has no captions, so deaf or hard-of-hearing users can't follow it.",
  "object-alt": "An embedded object has no text description for screen reader users.",
  "area-alt": "A clickable area on an image map has no text description for screen reader users.",
  "autocomplete-valid": "A form field's autocomplete attribute isn't a recognized value, which can prevent browsers from auto-filling it correctly.",
  bypass: "The page has no way for keyboard users to skip repeated navigation and jump to the main content.",
  "target-size": "An interactive element is too small to tap reliably, which is difficult for users with limited dexterity.",
  "scrollable-region-focusable": "A scrollable area on the page can't be reached using the keyboard.",
  "focus-order-semantics": "An element in the keyboard tab order doesn't behave like an interactive element, which can confuse keyboard users.",
};

export function describeRule(ruleId: string, fallbackHelp: string): string {
  return DESCRIPTIONS[ruleId] ?? fallbackHelp;
}
