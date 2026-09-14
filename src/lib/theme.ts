/**
 * The theme is a `dark` class on <html>, applied by an inline script that
 * runs before first paint. Doing it in React instead would mean the page
 * renders light and then flips, which is the flash every dark mode is judged
 * on. The trade-off is that the class is set outside React's knowledge, so
 * the root element carries `suppressHydrationWarning`.
 */
export const THEME_STORAGE_KEY = "allcess-theme";

export type Theme = "light" | "dark";

/** What a visitor gets before they have expressed a preference. */
export const DEFAULT_THEME: Theme = "dark";

export const THEME_COLOR: Record<Theme, string> = {
  light: "#F4F5F7",
  dark: "#101317",
};

/**
 * Runs before the body renders. Dark is the product's own look rather than
 * a mirror of the operating system, so only an explicit "light" turns it
 * off. Wrapped in try/catch because reading localStorage throws outright in
 * a Safari private window rather than returning null.
 *
 * The theme-color tag is corrected here too rather than in ThemeToggle's
 * mount effect, which lands after hydration and left the mobile browser
 * chrome tinted for the wrong theme on every light-mode page load. It waits
 * for DOMContentLoaded because Next renders that tag after this script.
 */
export const THEME_INIT_SCRIPT = `(function(){var k=${JSON.stringify(
  THEME_STORAGE_KEY
)},d=true;try{d=localStorage.getItem(k)!=="light";}catch(e){}document.documentElement.classList.toggle("dark",d);if(!d){document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",${JSON.stringify(
  THEME_COLOR.light
)});});}})();`;
