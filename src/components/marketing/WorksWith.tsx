import { Reveal } from "@/components/motion/Reveal";

/** Platforms people actually ask about, in the order they're likely to. */
const PLATFORMS = ["Shopify", "WooCommerce", "Wix", "Squarespace", "Webflow", "BigCommerce"];

/**
 * The slot other products fill with customer logos. There are no customers to
 * name yet, and inventing a row of them would cost this product the one thing
 * it sells, so the band carries two things that are true instead: what a scan
 * runs on, and what it runs.
 *
 * Set as text rather than each company's logo on purpose. A logo needs that
 * company's permission and reads as an endorsement they haven't given.
 */
export function WorksWith() {
  return (
    <section aria-labelledby="works-with" className="border-t border-line">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Reveal>
          <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:gap-8">
            <h2
              id="works-with"
              className="shrink-0 text-xs font-semibold uppercase tracking-wide text-rust-deep"
            >
              Works with
            </h2>
            <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              {PLATFORMS.map((platform) => (
                <li key={platform} className="text-lg font-semibold tracking-tight text-ink/70">
                  {platform}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-ink/60">
            Allcess scans any public store, whatever it was built with. On Shopify and
            WooCommerce it also names the theme files to edit. Built on axe-core, the open
            source engine behind Chrome&apos;s Lighthouse accessibility audit.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
