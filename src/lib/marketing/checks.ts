/**
 * The accessibility checks Allcess runs, grouped for the marketing site.
 *
 * Every entry here is a real axe-core rule the scanner actually reports on,
 * and `guided: true` marks the ones we ship written fix guidance for (see
 * lib/remediation.ts). Nothing aspirational — if a rule is listed, a scan
 * genuinely surfaces it.
 */

export type CheckCategory =
  | "Images"
  | "Links & buttons"
  | "Forms"
  | "Colour"
  | "Structure"
  | "Page basics"
  | "ARIA";

export interface Check {
  ruleId: string;
  title: string;
  category: CheckCategory;
  /** True when we ship step-by-step remediation guidance for this rule. */
  guided: boolean;
}

export const CHECK_CATEGORIES: CheckCategory[] = [
  "Images",
  "Links & buttons",
  "Forms",
  "Colour",
  "Structure",
  "Page basics",
  "ARIA",
];

export const CHECKS: Check[] = [
  { ruleId: "image-alt", title: "Images without a text description", category: "Images", guided: true },
  { ruleId: "input-image-alt", title: "Image buttons without a label", category: "Images", guided: false },
  { ruleId: "area-alt", title: "Image map areas without a label", category: "Images", guided: false },

  { ruleId: "link-name", title: "Links with no readable text", category: "Links & buttons", guided: true },
  { ruleId: "button-name", title: "Buttons with no accessible label", category: "Links & buttons", guided: true },
  { ruleId: "input-button-name", title: "Submit buttons with no value", category: "Links & buttons", guided: true },
  { ruleId: "link-in-text-block", title: "Links only distinguished by colour", category: "Links & buttons", guided: false },

  { ruleId: "label", title: "Form fields with no associated label", category: "Forms", guided: true },
  { ruleId: "form-field-multiple-labels", title: "Fields with conflicting labels", category: "Forms", guided: true },
  { ruleId: "select-name", title: "Dropdowns with no accessible name", category: "Forms", guided: false },
  { ruleId: "autocomplete-valid", title: "Invalid autocomplete attributes", category: "Forms", guided: false },

  { ruleId: "color-contrast", title: "Text with too little contrast", category: "Colour", guided: true },
  { ruleId: "link-in-text-block", title: "Colour used as the only signal", category: "Colour", guided: false },

  { ruleId: "heading-order", title: "Heading levels that skip", category: "Structure", guided: true },
  { ruleId: "page-has-heading-one", title: "Pages with no main heading", category: "Structure", guided: true },
  { ruleId: "list", title: "Lists containing invalid children", category: "Structure", guided: false },
  { ruleId: "listitem", title: "List items outside a list", category: "Structure", guided: false },
  { ruleId: "region", title: "Content outside any landmark", category: "Structure", guided: false },
  { ruleId: "landmark-one-main", title: "Pages with no main landmark", category: "Structure", guided: false },

  { ruleId: "document-title", title: "Pages with no title", category: "Page basics", guided: true },
  { ruleId: "html-has-lang", title: "Pages with no language set", category: "Page basics", guided: true },
  { ruleId: "meta-viewport", title: "Zoom disabled on mobile", category: "Page basics", guided: true },
  { ruleId: "duplicate-id", title: "Duplicate element IDs", category: "Page basics", guided: true },
  { ruleId: "frame-title", title: "Iframes with no title", category: "Page basics", guided: true },

  { ruleId: "aria-roles", title: "Invalid ARIA roles", category: "ARIA", guided: true },
  { ruleId: "aria-allowed-attr", title: "ARIA attributes not allowed on a role", category: "ARIA", guided: true },
  { ruleId: "aria-required-attr", title: "Missing required ARIA attributes", category: "ARIA", guided: true },
  { ruleId: "aria-valid-attr", title: "ARIA attributes with invalid names", category: "ARIA", guided: false },
  { ruleId: "aria-prohibited-attr", title: "ARIA attributes on the wrong element", category: "ARIA", guided: false },
  { ruleId: "nested-interactive", title: "Controls nested inside controls", category: "ARIA", guided: false },
];

/** What an automated scan genuinely cannot determine. Kept prominent on purpose. */
export const CANNOT_CHECK = [
  "Whether your checkout actually works with a screen reader",
  "Whether a video's captions are accurate rather than merely present",
  "Whether the tab order makes sense to someone who can't see the screen",
  "Whether alt text describes the image or just repeats the filename",
  "Anything that only appears once a real person tries to complete a task",
];

export const GUIDED_RULE_COUNT = new Set(
  CHECKS.filter((c) => c.guided).map((c) => c.ruleId)
).size;
