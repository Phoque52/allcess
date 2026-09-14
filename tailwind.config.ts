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
        sans: ["var(--font-titillium)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
