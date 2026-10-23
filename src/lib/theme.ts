/**
 * The theme is a `dark` class on <html>, applied by an inline script that
 * runs before first paint. Doing it in React instead would mean the page
 * renders light and then flips, which is the flash every dark mode is judged
 * on. The trade-off is that the class is set outside React's knowledge, so
 * the root element carries `suppressHydrationWarning`.
 */
// Renamed from "allcess-theme" when the default changed from dark to light,
// so a dark choice saved under the old default doesn't outlive the change:
// everyone starts in light, and picking dark again is one click.
export const THEME_STORAGE_KEY = "allcess-theme-v2";

export type Theme = "light" | "dark";

/** What a visitor gets before they have expressed a preference. */
export const DEFAULT_THEME: Theme = "light";

export const THEME_COLOR: Record<Theme, string> = {
  light: "#F6F7F9",
  dark: "#101317",
};

/**
 * Runs before the body renders. Light is the default: only a visitor who has
 * picked dark with the toggle (stored in localStorage) gets it. Wrapped in
 * try/catch because reading localStorage throws outright in a Safari private
 * window rather than returning null.
 *
 * The theme-color tag is corrected here too rather than in ThemeToggle's
 * mount effect, which lands after hydration and left the mobile browser
 * chrome tinted for the wrong theme on every dark-mode page load. It waits
 * for DOMContentLoaded because Next renders that tag after this script.
 */
export const THEME_INIT_SCRIPT = `(function(){var k=${JSON.stringify(
  THEME_STORAGE_KEY
)},d=false;try{d=localStorage.getItem(k)==="dark";}catch(e){}document.documentElement.classList.toggle("dark",d);if(d){document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",${JSON.stringify(
  THEME_COLOR.dark
)});});}})();`;
