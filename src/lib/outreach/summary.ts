import "server-only";
import { prisma } from "@/lib/prisma";
import { describeRule } from "@/lib/axe-rule-descriptions";
import { SEVERITY_ORDER } from "@/lib/violations";

/**
 * Short, plain names for the problems shop owners meet most, used in the
 * email's bullet list. The full sentences in axe-rule-descriptions read well
 * on a report page but are too long for an email someone skims.
 */
const SHORT_NAMES: Record<string, string> = {
  "image-alt": "images with no text description",
  "link-name": "links a screen reader can't name",
  "button-name": "buttons with no label",
  "input-button-name": "buttons with no label",
  label: "form fields without a label",
  "select-name": "drop-down menus without a label",
  "color-contrast": "text too faint to read against its background",
  "html-has-lang": "pages that don't declare their language",
  "document-title": "pages with no title",
  "meta-viewport": "pages that block zooming in",
  "aria-hidden-focus": "hidden elements the keyboard can still land on",
  "frame-title": "embedded frames with no title",
  "heading-order": "headings that skip levels",
  "page-has-heading-one": "pages with no main heading",
  "landmark-one-main": "pages without a main content area",
  region: "content outside the page's landmark areas",
  "duplicate-id-aria": "duplicate IDs that break screen-reader labels",
  "nested-interactive": "buttons or links nested inside each other",
  "scrollable-region-focusable": "scrolling areas the keyboard can't reach",
  "svg-img-alt": "icons with no text description",
  "role-img-alt": "graphics with no text description",
  "list": "lists a screen reader reads out wrongly",
  "listitem": "lists a screen reader reads out wrongly",
  "aria-allowed-attr": "invalid accessibility attributes",
  "aria-required-children": "menus or lists missing required parts",
  "link-in-text-block": "links that only stand out by colour",
  "aria-valid-attr": "misspelled accessibility attributes",
  "aria-valid-attr-value": "accessibility attributes with invalid values",
  "aria-roles": "elements with an invalid role",
  "aria-required-attr": "elements missing a required accessibility attribute",
  "aria-required-parent": "menu or list items outside their container",
  "aria-prohibited-attr": "labels screen readers are told to ignore",
  "aria-command-name": "controls with no accessible name",
  "aria-input-field-name": "input fields with no accessible name",
  "aria-toggle-field-name": "switches and checkboxes with no name",
  "image-redundant-alt": "image descriptions that repeat nearby text",
  "empty-heading": "empty headings",
  "duplicate-id": "duplicate element IDs",
  "duplicate-id-active": "duplicate IDs on buttons or links",
  tabindex: "elements that jump the keyboard tab order",
  bypass: "no way to skip past the menu",
  "valid-lang": "text marked with an invalid language",
  "html-lang-valid": "pages with an invalid language code",
  "td-headers-attr": "table cells with broken header links",
  "th-has-data-cells": "table headers with no data",
  "object-alt": "embedded objects with no text alternative",
  "input-image-alt": "image buttons with no text alternative",
  "area-alt": "image map areas with no text alternative",
  "autocomplete-valid": "form fields with the wrong autofill hint",
  "target-size": "buttons or links too small to tap",
};

export interface IssueLine {
  ruleId: string;
  impact: string;
  shortName: string;
  description: string;
  helpUrl: string;
  /** Elements affected across all pages. */
  count: number;
  /** Pages it appears on. */
  pages: number;
}

export interface ProspectScanSummary {
  scanId: string;
  completedAt: Date | null;
  pagesScanned: number;
  issueCount: number;
  violationCount: number;
  bySeverity: { critical: number; serious: number; moderate: number; minor: number };
  issues: IssueLine[];
}

export function shortName(ruleId: string, help: string): string {
  if (SHORT_NAMES[ruleId]) return SHORT_NAMES[ruleId];
  const sentence = describeRule(ruleId, help).split(/[.,]/)[0];
  return sentence.charAt(0).toLowerCase() + sentence.slice(1);
}

/** Everything the email and the free report say about one finished scan. */
export async function summarizeScan(scanId: string): Promise<ProspectScanSummary | null> {
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    select: {
      id: true,
      status: true,
      completedAt: true,
      pagesScanned: true,
      violationCount: true,
      violations: {
        select: { ruleId: true, impact: true, description: true, helpUrl: true, scanPageId: true },
      },
    },
  });
  if (!scan || scan.status !== "COMPLETED") return null;

  const byRule = new Map<string, IssueLine & { pageIds: Set<string> }>();
  for (const v of scan.violations) {
    let line = byRule.get(v.ruleId);
    if (!line) {
      line = {
        ruleId: v.ruleId,
        impact: v.impact,
        shortName: shortName(v.ruleId, v.description),
        description: describeRule(v.ruleId, v.description),
        helpUrl: v.helpUrl,
        count: 0,
        pages: 0,
        pageIds: new Set(),
      };
      byRule.set(v.ruleId, line);
    }
    line.count++;
    line.pageIds.add(v.scanPageId);
  }

  const issues = [...byRule.values()]
    .map(({ pageIds, ...line }) => ({ ...line, pages: pageIds.size }))
    .sort(
      (a, b) =>
        SEVERITY_ORDER.indexOf(a.impact) - SEVERITY_ORDER.indexOf(b.impact) || b.count - a.count
    );

  const bySeverity = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const issue of issues) {
    const key = issue.impact.toLowerCase() as keyof typeof bySeverity;
    if (key in bySeverity) bySeverity[key]++;
  }

  return {
    scanId: scan.id,
    completedAt: scan.completedAt,
    pagesScanned: scan.pagesScanned ?? 0,
    issueCount: issues.length,
    violationCount: scan.violationCount ?? scan.violations.length,
    bySeverity,
    issues,
  };
}
