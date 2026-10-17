/**
 * Shared class strings for interactive elements, so buttons, cards and
 * fields read as one system instead of each component inventing its own.
 *
 * The system, in one place:
 *   - Controls are 40px tall (36px for `sm`), 6px radius, 14px semibold.
 *   - Containers (cards, panels) are 8px radius with a hairline border.
 *   - Hover changes colour only. Nothing scales, tilts or glows.
 *
 * Colours are semantic tokens, never raw palette values, which is what lets
 * the whole set follow the light/dark theme without a `dark:` variant. The
 * one deliberate exception is `text-white` on filled buttons: the fill stays
 * the same in both themes, so its label must not flip with `ink`.
 */
const control =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";

const sizeMd = "h-10 px-4 text-sm";
const sizeSm = "h-9 px-3.5 text-sm";
const sizeLg = "h-12 px-6 text-base";

const primaryTone = "bg-accent text-white shadow-sm hover:bg-accent-hover";
const secondaryTone =
  "border border-line-strong bg-surface text-ink shadow-sm hover:border-ink/40 hover:bg-clay/60";

export const btnPrimary = `${control} ${sizeMd} ${primaryTone}`;
export const btnPrimarySm = `${control} ${sizeSm} ${primaryTone}`;
export const btnPrimaryLg = `${control} ${sizeLg} ${primaryTone}`;

export const btnSecondary = `${control} ${sizeMd} ${secondaryTone}`;
export const btnSecondarySm = `${control} ${sizeSm} ${secondaryTone}`;
export const btnSecondaryLg = `${control} ${sizeLg} ${secondaryTone}`;

/** Kept as an alias: older call sites asked for an outline, which is now the secondary button. */
export const btnOutline = btnSecondary;

/** Text-only action for low-emphasis commands next to a primary one. */
export const btnGhost = `${control} ${sizeMd} text-ink/80 hover:bg-clay hover:text-ink`;

// Solid red in both themes, so the label stays white and the meaning stays
// obvious.
export const btnDanger = `${control} ${sizeMd} bg-danger text-white shadow-sm hover:bg-danger-strong`;

export const btnDangerOutline = `${control} ${sizeMd} border border-sev-critical/60 bg-surface text-sev-critical hover:border-danger hover:bg-danger hover:text-white`;

/** Text link in the brand colour, for inline and "View report" style links. */
export const textLink =
  "inline-flex items-center gap-1 font-medium text-rust-deep transition-colors hover:text-rust-deeper";

export const card = "rounded-lg border border-line bg-surface shadow-sm";

export const cardHover = `${card} transition-colors duration-150 hover:border-line-strong`;

// `line-strong` rather than `line`: a divider between rows can be faint, but
// the border of an input is the only thing telling you where the field is,
// and at `line` it all but disappears against a dark surface.
export const inputField =
  "h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-ink shadow-sm transition-colors duration-150 placeholder:text-ink/50 focus:border-rust-deep focus:outline-none focus:ring-2 focus:ring-rust/25";

/** Small field label above an input. */
export const fieldLabel = "mb-1.5 block text-sm font-medium text-ink";

/** Muted label for a statistic or a group of controls. Sentence case. */
export const metaLabel = "text-xs font-medium text-ink/60";
