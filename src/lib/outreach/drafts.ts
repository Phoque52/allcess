import "server-only";
import type { Prospect } from "@prisma/client";
import { SITE_URL, LEGAL_ADDRESS } from "@/lib/site-meta";
import { shortNameNl, type ProspectScanSummary } from "@/lib/outreach/summary";

/**
 * The emails themselves. Plain text, short, written by a person to a person:
 * no images, no tracking pixels, no HTML layout, one link to the report and
 * one to opt out. That is what reads as a real message to both the reader and
 * the spam filter, and it's also simply the honest version.
 *
 * Every message carries what the US CAN-SPAM Act asks of commercial email: a
 * truthful subject, who it's from, a postal address and a working way to opt
 * out.
 */

export const reportUrl = (p: Pick<Prospect, "token">) => `${SITE_URL}/r/${p.token}`;
export const unsubscribeUrl = (p: Pick<Prospect, "token">) => `${SITE_URL}/unsubscribe/${p.token}`;
/** Where a first email sends people: signing up needs no reply and no card. */
export const signupUrl = () => `${SITE_URL}/signup`;
/** RFC 8058 one-click endpoint, for the List-Unsubscribe header. */
export const oneClickUnsubscribeUrl = (p: Pick<Prospect, "token">) =>
  `${SITE_URL}/api/outreach/unsubscribe/${p.token}`;

function greeting(p: Prospect): string {
  const first = p.contactName?.trim().split(/\s+/)[0];
  return first ? `Hi ${first},` : "Hi,";
}

function footer(p: Prospect): string {
  const address = LEGAL_ADDRESS ? `Allcess, ${LEGAL_ADDRESS}` : "Allcess";
  return [
    "--",
    address,
    `If you'd rather not hear from me again: ${unsubscribeUrl(p)}`,
  ].join("\n");
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function topIssues(summary: ProspectScanSummary, max = 3): string {
  return summary.issues
    .slice(0, max)
    .map((i) => `- ${i.shortName} (${plural(i.count, "place")})`)
    .join("\n");
}

function blockingCount(summary: ProspectScanSummary): number {
  return summary.bySeverity.critical + summary.bySeverity.serious;
}

/** Dutch for prospects in the Netherlands, English for everyone else. */
export function isDutch(p: Pick<Prospect, "country">): boolean {
  return p.country?.trim().toUpperCase() === "NL";
}

function greetingNl(p: Prospect): string {
  const first = p.contactName?.trim().split(/\s+/)[0];
  return first ? `Hoi ${first},` : "Hoi,";
}

function footerNl(p: Prospect): string {
  const address = LEGAL_ADDRESS ? `Allcess, ${LEGAL_ADDRESS}` : "Allcess";
  return ["--", address, `Liever geen berichten meer van mij? ${unsubscribeUrl(p)}`].join("\n");
}

function countNl(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function topIssuesNl(summary: ProspectScanSummary, max = 3): string {
  return summary.issues
    .slice(0, max)
    .map((i) => `- ${shortNameNl(i.ruleId, i.shortName)} (${countNl(i.count, "plek", "plekken")})`)
    .join("\n");
}

function firstEmailNl(p: Prospect, summary: ProspectScanSummary): Draft {
  const pages = countNl(summary.pagesScanned, "pagina", "pagina's");
  const issues = countNl(summary.issueCount, "toegankelijkheidsprobleem", "toegankelijkheidsproblemen");
  const blocking = blockingCount(summary);
  const intro = `Ik heb een gratis toegankelijkheidsscan gedaan op ${p.domain} en die vond ${issues} op ${pages}`;
  const report = `Het volledige rapport, met waar elk probleem zit en hoe je het oplost, staat hier (zonder account, in het Engels): ${reportUrl(p)}`;

  if (p.kind === "AGENCY") {
    return {
      subject: `Toegankelijkheidscheck van ${p.domain}`,
      body: [
        greetingNl(p),
        "",
        `Ik heb een scanner gebouwd die webshops controleert op toegankelijkheidsproblemen. Ik heb hem op ${p.domain} zelf losgelaten, zodat je ziet wat hij oplevert in plaats van dat je mij op mijn woord moet geloven.`,
        "",
        `${issues} op ${pages}. De belangrijkste:`,
        "",
        topIssuesNl(summary),
        "",
        `Het volledige rapport, zonder account (in het Engels): ${reportUrl(p)}`,
        "",
        "Ik schrijf bureaus aan omdat de webshops van jullie klanten dezelfde check nodig hebben, en steeds meer klanten ernaar vragen sinds de European Accessibility Act afgelopen juni is ingegaan. Allcess groepeert bevindingen per oplossing in plaats van per pagina, dus één aanpassing in het thema die 40 pagina's oplost, staat er als één regel. Elke scan is te exporteren als gedateerd PDF-rapport dat je aan je klant kunt geven.",
        "",
        `Als dat nuttig lijkt, kun je gratis een klantwebshop scannen op ${signupUrl()} — geen creditcard, en geen gesprek met mij. Zo niet, dan is het rapport hierboven van jou.`,
        "",
        "Groet,",
        "Ayaz",
        "Allcess, allcess.com",
        "",
        footerNl(p),
      ].join("\n"),
    };
  }

  return {
    subject: `Toegankelijkheidscheck van ${p.domain}`,
    body: [
      greetingNl(p),
      "",
      intro +
        (blocking > 0
          ? `, waarvan ${blocking} ernstig genoeg om sommige klanten het kopen onmogelijk te maken.`
          : ".") +
        " De belangrijkste:",
      "",
      topIssuesNl(summary),
      "",
      report,
      "",
      "Zulke problemen houden mensen die een schermlezer of alleen een toetsenbord gebruiken tegen bij het afrekenen, en sinds juni 2025 vallen veel webshops onder de European Accessibility Act. De meeste zijn snel op te lossen in het thema.",
      "",
      "Ik heb Allcess gemaakt om webshops zoals de jouwe automatisch te blijven controleren en te laten weten wanneer er iets nieuws stukgaat. Als dat handig klinkt, help ik je graag op weg. Zo niet, dan hoop ik dat het rapport helpt.",
      "",
      "Groet,",
      "Ayaz",
      "Allcess, allcess.com",
      "",
      footerNl(p),
    ].join("\n"),
  };
}

export interface Draft {
  subject: string;
  body: string;
}

export function firstEmail(p: Prospect, summary: ProspectScanSummary): Draft {
  if (isDutch(p)) return firstEmailNl(p, summary);
  const pages = plural(summary.pagesScanned, "page");
  const issues = plural(summary.issueCount, "accessibility issue");
  const blocking = blockingCount(summary);

  if (p.kind === "AGENCY") {
    return {
      subject: `Accessibility check of ${p.domain}`,
      body: [
        greeting(p),
        "",
        `I built a scanner that checks e-commerce sites for accessibility problems. I ran it on ${p.domain} itself, so you can see what it produces rather than take my word for it.`,
        "",
        `${issues} across ${pages}. The main ones:`,
        "",
        topIssues(summary),
        "",
        `Full report, no sign-up: ${reportUrl(p)}`,
        "",
        "I'm writing to agencies because your clients' stores need the same check, and more of them are asking since the European Accessibility Act came into force last June. Allcess groups findings by fix instead of by page, so one theme edit that clears 40 pages shows up as a single line, and every scan exports to a dated PDF you can hand to the client.",
        "",
        `If that's useful, you can scan a client store free at ${signupUrl()} — no card, and no call with me. If not, the report above is yours to keep.`,
        "",
        "Ayaz",
        "Allcess, allcess.com",
        "",
        footer(p),
      ].join("\n"),
    };
  }

  return {
    subject: `Accessibility check of ${p.domain}`,
    body: [
      greeting(p),
      "",
      `I ran a free accessibility scan on ${p.domain} and it found ${issues} across ${pages}` +
        (blocking > 0
          ? `, ${blocking} of them serious enough to stop some customers from using the store.`
          : ".") +
        " The main ones:",
      "",
      topIssues(summary),
      "",
      `The full report, with where each problem is and how to fix it, is here (no sign-up): ${reportUrl(p)}`,
      "",
      "Problems like these keep people who use screen readers or a keyboard from buying, and in the US they're also behind thousands of accessibility lawsuits against online stores every year. Most are quick fixes in the theme.",
      "",
      "I built Allcess to keep checking stores like yours automatically and tell you when something new breaks. If that sounds useful, I'd be glad to set you up. If not, I hope the report helps.",
      "",
      "Ayaz",
      "Allcess, allcess.com",
      "",
      footer(p),
    ].join("\n"),
  };
}

export function followUpEmail(p: Prospect, firstSubject: string): Draft {
  if (isDutch(p)) {
    return {
      subject: firstSubject.startsWith("Re: ") ? firstSubject : `Re: ${firstSubject}`,
      body: [
        greetingNl(p),
        "",
        `Ik wilde even checken of mijn bericht over ${p.domain} is aangekomen. Het gratis rapport staat nog steeds hier: ${reportUrl(p)}`,
        "",
        "Als toegankelijkheid nu geen prioriteit is, helemaal geen probleem, dan schrijf ik niet meer.",
        "",
        "Groet,",
        "Ayaz",
        "",
        footerNl(p),
      ].join("\n"),
    };
  }
  return {
    subject: firstSubject.startsWith("Re: ") ? firstSubject : `Re: ${firstSubject}`,
    body: [
      greeting(p),
      "",
      `Just making sure my note about ${p.domain} reached you. The free report is still here: ${reportUrl(p)}`,
      "",
      "If accessibility isn't a priority right now, no problem at all, and I won't write again.",
      "",
      "Ayaz",
      "",
      footer(p),
    ].join("\n"),
  };
}
