import type { Config } from "tailwindcss";

/**
 * Every colour points at a CSS variable defined in `globals.css`, which is
 * what makes `darkMode: "class"` work without a single `dark:` variant in
 * the components. The `<alpha-value>` placeholder keeps `/60`-style opacity
 * modifiers functional, so `text-ink/60` still composites correctly against
 * whichever background the active theme puts behind it.
 */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        // Cards and panels. Light mode renders this #FFFFFF, so it replaced
        // the `bg-white` that used to be scattered through the components.
        surface: token("surface"),
        cream: token("cream"),
        ink: token("ink"),
        // Brand orange, used for the mark, bars and decorative fills. Text
        // sitting on it uses `on-rust`, never `cream`, because the fill is
        // light in both themes.
        rust: token("rust"),
        "rust-dark": token("rust-dark"),
        // Interactive/text orange. Dark in light mode, light in dark mode;
        // both clear WCAG AA, which our own scanner checks.
        "rust-deep": token("rust-deep"),
        "rust-deeper": token("rust-deeper"),
        "on-rust": token("on-rust"),
        // Filled orange that carries white text: buttons and the selected
        // state of segmented controls. Deeper than `rust` so a 14px label
        // clears 4.5:1 (4.77:1), where white on the brand orange only
        // reaches 3.1:1 and needed oversized bold type to pass.
        accent: token("accent"),
        "accent-hover": token("accent-hover"),
        clay: token("clay"),
        moss: token("moss"),
        line: token("line"),
        // For the edge of a control rather than a decorative divider: the
        // border of an input is the only thing telling you where it is.
        "line-strong": token("line-strong"),

        // Severity, as text and as pill backgrounds.
        "sev-critical": token("sev-critical"),
        "sev-serious": token("sev-serious"),
        "sev-moderate": token("sev-moderate"),
        "sev-minor": token("sev-minor"),
        "sev-critical-soft": token("sev-critical-soft"),
        "sev-serious-soft": token("sev-serious-soft"),
        "sev-moderate-soft": token("sev-moderate-soft"),
        "sev-minor-soft": token("sev-minor-soft"),

        // Severity as a solid fill in bars and charts, where nothing sits on
        // top and the colour can stay saturated.
        "bar-critical": token("bar-critical"),
        "bar-serious": token("bar-serious"),
        "bar-moderate": token("bar-moderate"),
        "bar-minor": token("bar-minor"),

        ok: token("ok"),
        danger: token("danger"),
        "danger-strong": token("danger-strong"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-sans-ext)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      // One type scale for the whole product, roughly a major third, with
      // line heights on a 4px grid and tracking that tightens as size grows.
      // Overrides Tailwind's defaults so the existing `text-*` classes all
      // land on it rather than each page picking its own in-between sizes.
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }], // 11/16
        xs: ["0.75rem", { lineHeight: "1rem" }], // 12/16
        sm: ["0.875rem", { lineHeight: "1.25rem" }], // 14/20
        base: ["1rem", { lineHeight: "1.5rem" }], // 16/24
        lg: ["1.125rem", { lineHeight: "1.75rem" }], // 18/28
        xl: ["1.25rem", { lineHeight: "1.75rem", letterSpacing: "-0.005em" }], // 20/28
        "2xl": ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }], // 24/32
        "3xl": ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.015em" }], // 30/38
        "4xl": ["2.375rem", { lineHeight: "2.875rem", letterSpacing: "-0.02em" }], // 38/46
        "5xl": ["3rem", { lineHeight: "3.5rem", letterSpacing: "-0.025em" }], // 48/56
      },
      // Three radii, by role: 4px for small inline things (badges inside
      // text, checkboxes), 6px for controls, 8px for anything that contains
      // other things. Pills (rounded-full) are kept for counts and filters.
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "6px",
        lg: "8px",
        xl: "12px",
      },
      maxWidth: {
        page: "72rem", // 1152px, the marketing column
        app: "64rem", // 1024px, the signed-in column
      },
      boxShadow: {
        // Quiet elevation: a hairline plus a short, low-opacity drop. Cards
        // are separated by their border, the shadow only grounds them.
        sm: "0 1px 2px 0 rgb(16 24 40 / 0.04)",
        DEFAULT: "0 1px 3px 0 rgb(16 24 40 / 0.06), 0 1px 2px -1px rgb(16 24 40 / 0.04)",
        md: "0 4px 12px -2px rgb(16 24 40 / 0.08), 0 2px 4px -2px rgb(16 24 40 / 0.04)",
        lg: "0 12px 32px -8px rgb(16 24 40 / 0.14), 0 4px 8px -4px rgb(16 24 40 / 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
