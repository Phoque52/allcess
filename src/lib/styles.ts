/**
 * Shared class strings for interactive elements, so buttons/cards read as
 * one consistent system instead of each component inventing its own hover
 * and press states.
 *
 * Colours here are semantic tokens, never raw palette values, which is what
 * lets the whole set follow the light/dark theme without a `dark:` variant.
 * The one deliberate exception is `text-white` on the primary button: the
 * orange fill is light in both themes, so its label must not flip with `ink`.
 */
export const btnPrimaryClip = "polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px)";

export const btnPrimary =
  "inline-flex items-center justify-center [clip-path:polygon(8px_0,100%_0,100%_100%,0_100%,0_8px)] bg-rust px-5 py-2.5 text-[19px] font-bold leading-tight text-white shadow-[0_0_0_rgba(255,90,31,0)] transition-all duration-150 hover:bg-rust-dark hover:shadow-[0_0_18px_-3px_rgba(255,90,31,0.65)] active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

export const btnSecondary =
  "inline-flex items-center justify-center rounded-sm border border-ink px-4 py-2 text-sm font-medium text-ink transition-all duration-150 hover:bg-ink hover:text-cream active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

export const btnOutline =
  "inline-flex items-center justify-center rounded-sm border border-line px-4 py-2 text-sm font-medium text-ink transition-all duration-150 hover:border-rust hover:bg-clay/60 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

// Solid red in both themes, so the label stays white and the meaning stays
// obvious. Only the hover moves: darker on light, brighter on dark.
export const btnDanger =
  "inline-flex items-center justify-center rounded-md bg-danger px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-danger-strong hover:shadow-md active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

export const btnDangerOutline =
  "inline-flex items-center justify-center rounded-md border border-sev-critical px-4 py-2 text-sm font-medium text-sev-critical transition-all duration-150 hover:bg-danger hover:border-danger hover:text-white active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

export const card =
  "rounded-md border border-line bg-surface shadow-sm transition-shadow duration-200";

export const cardHover = `${card} hover:shadow-md`;

// `line-strong` rather than `line`: a divider between rows can be faint, but
// the border of an input is the only thing telling you where the field is,
// and at `line` it all but disappears against a dark surface.
export const inputField =
  "w-full rounded-sm border border-line-strong bg-surface px-3 py-2 text-sm text-ink transition-colors duration-150 placeholder:text-ink/50 focus:border-rust focus:outline-none focus:ring-2 focus:ring-rust/30";
