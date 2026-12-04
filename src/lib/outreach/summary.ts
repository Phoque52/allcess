import "server-only";
import type { Platform } from "@prisma/client";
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

/** The same short names in Dutch, for emails to Dutch agencies and stores. */
const SHORT_NAMES_NL: Record<string, string> = {
  "image-alt": "afbeeldingen zonder tekstbeschrijving",
  "link-name": "links die een schermlezer niet kan benoemen",
  "button-name": "knoppen zonder label",
  "input-button-name": "knoppen zonder label",
  label: "formuliervelden zonder label",
  "select-name": "keuzemenu's zonder label",
  "color-contrast": "tekst met te weinig contrast met de achtergrond",
  "html-has-lang": "pagina's die hun taal niet aangeven",
  "document-title": "pagina's zonder titel",
  "meta-viewport": "pagina's waarop inzoomen geblokkeerd is",
  "aria-hidden-focus": "verborgen elementen die het toetsenbord toch bereikt",
  "frame-title": "ingesloten frames zonder titel",
  "heading-order": "koppen die niveaus overslaan",
  "page-has-heading-one": "pagina's zonder hoofdkop",
  "landmark-one-main": "pagina's zonder hoofdinhoud-gebied",
  region: "inhoud buiten de herkenningspunten van de pagina",
  "duplicate-id-aria": "dubbele ID's die schermlezer-labels breken",
  "nested-interactive": "knoppen of links die in elkaar zitten",
  "scrollable-region-focusable": "scrollgebieden die het toetsenbord niet bereikt",
  "svg-img-alt": "iconen zonder tekstbeschrijving",
  "role-img-alt": "afbeeldingen zonder tekstbeschrijving",
  list: "lijsten die een schermlezer verkeerd voorleest",
  listitem: "lijsten die een schermlezer verkeerd voorleest",
  "aria-allowed-attr": "ongeldige toegankelijkheidsattributen",
  "aria-required-children": "menu's of lijsten waar verplichte onderdelen ontbreken",
  "link-in-text-block": "links die alleen door kleur opvallen",
  "aria-valid-attr": "verkeerd gespelde toegankelijkheidsattributen",
  "aria-valid-attr-value": "toegankelijkheidsattributen met ongeldige waarden",
  "aria-roles": "elementen met een ongeldige rol",
  "aria-required-attr": "elementen zonder verplicht toegankelijkheidsattribuut",
  "aria-required-parent": "menu- of lijstitems buiten hun container",
  "aria-prohibited-attr": "labels die schermlezers moeten negeren",
  "aria-command-name": "bedieningselementen zonder toegankelijke naam",
  "aria-input-field-name": "invoervelden zonder toegankelijke naam",
  "aria-toggle-field-name": "schakelaars en vinkjes zonder naam",
  "image-redundant-alt": "afbeeldingsbeschrijvingen die tekst ernaast herhalen",
  "empty-heading": "lege koppen",
  "duplicate-id": "dubbele element-ID's",
  "duplicate-id-active": "dubbele ID's op knoppen of links",
  tabindex: "elementen die de tabvolgorde verstoren",
  bypass: "geen manier om het menu over te slaan",
  "valid-lang": "tekst met een ongeldige taalcode",
  "html-lang-valid": "pagina's met een ongeldige taalcode",
  "td-headers-attr": "tabelcellen met kapotte koppelingen naar koppen",
  "th-has-data-cells": "tabelkoppen zonder gegevens",
  "object-alt": "ingesloten objecten zonder tekstalternatief",
  "input-image-alt": "afbeeldingsknoppen zonder tekstalternatief",
  "area-alt": "klikbare afbeeldingsgebieden zonder tekstalternatief",
  "autocomplete-valid": "formuliervelden met de verkeerde invulhint",
  "target-size": "knoppen of links die te klein zijn om aan te tikken",
};

/** Dutch short name, or the English one when there is no translation yet. */
export function shortNameNl(ruleId: string, english: string): string {
  return SHORT_NAMES_NL[ruleId] ?? english;
}

/**
 * One place the problem actually occurs, so the report can point at a real
 * element instead of describing the rule in the abstract. The first one found
 * is as good as any: the point is to give someone something to search their
 * theme for, not to list all 166 of them.
 */
export interface IssueExample {
  /** The page it was found on. */
  pageUrl: string;
  /** axe's CSS path to the element, e.g. ".header__icon > a". */
  selector: string | null;
  /** The element's own markup, trimmed to something readable. */
  html: string | null;
}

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
  /** Where to go and look. Absent only if the violation row had nothing usable. */
  example?: IssueExample;
}

export interface ProspectScanSummary {
  scanId: string;
  completedAt: Date | null;
  pagesScanned: number;
  issueCount: number;
  violationCount: number;
  bySeverity: { critical: number; serious: number; moderate: number; minor: number };
  issues: IssueLine[];
  /** Detected from the entry page; decides which platform's fix notes to show. */
  platform: Platform | null;
}

/**
 * axe stores `target` as an array of CSS selectors, and nests it one level
 * deeper when the element sits inside an iframe. Flatten it and take the
 * last, most specific entry.
 */
export function selectorOf(target: unknown): string | null {
  const flat: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") flat.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
  };
  walk(target);
  const last = flat[flat.length - 1];
  return last?.trim() ? last.trim().slice(0, 200) : null;
}

/**
 * axe's `html` is the element's opening tag and contents. Long ones (a whole
 * product card, say) are cut at the first tag boundary past the limit so the
 * snippet still ends somewhere sensible.
 */
export function trimSnippet(html: string | null | undefined, max = 220): string | null {
  const s = html?.replace(/\s+/g, " ").trim();
  if (!s) return null;
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const lastGt = cut.lastIndexOf(">");
  return (lastGt > max * 0.5 ? cut.slice(0, lastGt + 1) : cut) + " …";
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
      platform: true,
      violationCount: true,
      violations: {
        select: {
          ruleId: true,
          impact: true,
          description: true,
          helpUrl: true,
          scanPageId: true,
          target: true,
          html: true,
          scanPage: { select: { url: true } },
        },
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
        example: {
          pageUrl: v.scanPage.url,
          selector: selectorOf(v.target),
          html: trimSnippet(v.html),
        },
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
    platform: scan.platform,
  };
}
