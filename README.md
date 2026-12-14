# Allcess

An accessibility scanner for small online stores: crawl a site, test every page against WCAG 2.2, and tell the owner what's broken and how to fix it in their own theme.

Built and run solo between **September and December 2026**. ~15,500 lines of TypeScript across 184 files. Live at allcess.com until December 2026.

**Status: archived.** It worked. Nobody bought it. The last section of this README is about why, and it's the part worth reading.

![A free report page: two issues found across 15 pages, with the fix for a contrast failure expanded, including a Shopify-specific note and the exact element it happens on](docs/screenshots/report.png)

## What it did

You gave it a store's address. It crawled the site, ran [axe-core](https://github.com/dequelabs/axe-core) against every page it found in a headless Chromium, and turned the results into something a shop owner could act on:

- **Findings grouped by fix, not by page.** One missing `alt` pattern in a product card template is one line in the report, not forty. The count of affected pages sits next to it.
- **Fixes written for the platform the store actually runs on.** The scanner sniffs Shopify and WooCommerce from the page source, then shows remediation written for that stack — *"product images are usually rendered in `product-card.liquid` — use `alt="{{ image.alt | default: product.title }}"`"* rather than a link to a spec.
- **One real occurrence per issue**: the page it was found on, axe's CSS path to the element, and the element's own markup.
- **Scheduled rescans**, because a theme update or a new app brings problems back. Email alerts when something new breaks.
- **Free report pages** behind an unguessable token, so a prospect could see their own results without an account.

The scanner found a part of what can go wrong, not all of it, and the product said so on every report. Automated testing catches maybe a third of WCAG failures; claiming otherwise is how the overlay industry got its reputation.

## How it was built

| | |
|---|---|
| Framework | Next.js 16 (App Router), React, Tailwind |
| Data | Prisma 7, PostgreSQL |
| Auth | Auth.js — credentials and Google, email verification, password reset |
| Scanning | Playwright-driven Chromium running axe-core, with a concurrency cap |
| Billing | Paddle (merchant of record), plans, webhooks, plan limits |
| Email | Resend for transactional, Zoho Mail's API for outreach |
| Deploy | Docker on Railway, migrations run at container start |

A few things in here were more interesting than they look:

**The scan queue** (`src/lib/scan-queue.ts`, `scan-runner.ts`, `scan-recovery.ts`) runs browsers under a concurrency limit, recovers scans orphaned by a container restart, and caps pages per site so one enormous catalogue can't eat the worker.

**The remediation layer** (`src/lib/remediation.ts`) maps axe rule IDs to plain-English fixes with platform-specific notes — the thing that separated this from the free tools.

**The outreach system** (`src/lib/outreach/`) is a small cold-email platform: prospect import, automatic scanning, draft generation in English and Dutch, per-region sending windows, a daily cap with randomised gaps between sends, RFC 8058 one-click unsubscribe, a CAN-SPAM footer, suppression lists, and a hard rule that nothing sends without a human ticking a box. Railway blocks outbound SMTP, so sending goes through Zoho Mail's HTTP API with an OAuth refresh token, encrypted at rest with AES-256-GCM.

Being an accessibility product, the site had to pass its own scanner. Disclosure widgets are native `<details>`/`<summary>`, everything works from the keyboard, contrast meets AA in both themes, and the report page states its own limitations.

## Running it

```bash
cp .env.example .env     # fill in DATABASE_URL and AUTH_SECRET at minimum
npm install
npx prisma migrate dev
npm run dev
```

Scanning needs a Chromium that Playwright can drive; the Dockerfile shows how it's installed in production.

## What happened

I sent **103 cold emails** to e-commerce agencies in the Netherlands, Belgium, Ireland, the UK and the US. Every one included a free, real scan of the recipient's own site.

- 9 opened their report
- 1 replied — *"Stop this!"*
- 0 customers, €0 revenue
- ~€37/month to run

Four things I'd take to the next one:

**1. Detection is a commodity; fixing isn't.** axe-core is free and open source. Lighthouse ships inside Chrome. I was charging for a report anyone could generate in thirty seconds, and the tools in this market that have real customers don't report problems — they fix them, automatically, in the code. I understood this about six weeks later than I should have.

**2. I picked customers the law doesn't frighten.** The European Accessibility Act sounds like a deadline until you read the exemptions: microenterprises are out, and in year one of enforcement there wasn't a single fine anywhere in the EU. The first court cases went after Carrefour — and a French court ruled Auchan's €144m e-commerce arm *too small* to be covered. The shops my agencies build are a thousand times smaller than that. Nobody was asking them for this, so they weren't asking me.

**3. The ask matters more than the product.** 93 emails offering a free trial produced zero replies. So I rewrote the pitch to sell a one-off paid audit instead — a thing an agency could mark up and bill a client for — and sent ten more. Still nothing, but it cost two weeks to find out rather than two months, and "will anyone pay for this" is the only question that was ever worth asking.

**4. Run the sales test before building the thing.** I had a working scanner, scheduled rescans, Paddle billing and nine articles before I had a single conversation with a buyer. The order should have been the other way round.

I'd rather publish this with the numbers in it than quietly delete it. The code works; the business didn't, and knowing exactly which part failed is most of what I got out of three months.

## Articles

Nine pieces written for the site, in `content/articles/` — plain-language explanations of accessibility problems for shop owners, each sourced:

- [The web is for everyone](content/articles/the-web-is-for-everyone.md)
- [How disabled people use the web](content/articles/how-disabled-people-use-the-web.md)
- [Alt text for product photos](content/articles/alt-text-for-product-photos.md)
- [Colour contrast](content/articles/colour-contrast.md)
- [Accessibility overlays](content/articles/accessibility-overlays.md)
- [The European Accessibility Act](content/articles/european-accessibility-act.md)
- [Accessible checkout](content/articles/accessible-checkout.md)
- [Keyboard navigation](content/articles/keyboard-navigation.md)
- [Your links should say where they go](content/articles/link-text.md)

## More screenshots

| | |
|---|---|
| ![The Allcess landing page](docs/screenshots/home.png) | ![The platform page explaining how scanning works](docs/screenshots/platform.png) |
| ![The page listing what the scanner checks](docs/screenshots/checks.png) | ![An article page about link text](docs/screenshots/article.png) |

## Licence

MIT — see [LICENSE](LICENSE).

Built by Ayaz Ata Türkmen.
