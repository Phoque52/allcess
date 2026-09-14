"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY, THEME_COLOR, type Theme } from "@/lib/theme";

/**
 * Which face shows is decided entirely by CSS from the `dark` class on
 * <html>, not by React state, so the control is correct on the very first
 * paint and there is nothing for hydration to disagree about. Only the
 * accessible label and the browser-chrome tint need to know the current
 * theme, and those wait for mount rather than guessing on the server.
 */
export function ThemeToggle({
  variant = "icon",
  className = "",
}: {
  /** `menuitem` renders a full-width labelled row for a dropdown. */
  variant?: "icon" | "menuitem";
  className?: string;
}) {
  const [theme, setTheme] = useState<Theme | null>(null);

  // Only the label needs this. The pre-paint script already set both the
  // class and the theme-color tag, so there is nothing to correct on mount.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const current: Theme =
      theme ?? (document.documentElement.classList.contains("dark") ? "dark" : "light");
    const next: Theme = current === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // A private window can refuse to store. The theme still applies for
      // this page load; it just will not be remembered.
    }
    syncThemeColor(next);
    setTheme(next);
  }

  const label =
    theme === null
      ? "Switch theme"
      : theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme";

  if (variant === "menuitem") {
    return (
      <button
        type="button"
        role="menuitem"
        onClick={toggle}
        aria-label={label}
        className={`flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-ink transition-colors hover:bg-clay/40 ${className}`}
      >
        {/* Both rows are always in the DOM; CSS picks one. The label names
            the destination, not the current state, because "Dark theme" in a
            menu reads as much like a status as an action. */}
        <span className="flex items-center gap-2.5 dark:hidden">
          <Moon size={15} aria-hidden="true" className="text-ink/60" />
          Switch to dark
        </span>
        <span className="hidden items-center gap-2.5 dark:flex">
          <Sun size={15} aria-hidden="true" className="text-ink/60" />
          Switch to light
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-sm text-ink/70 transition-colors duration-150 hover:bg-clay hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/40 ${className}`}
    >
      <Sun size={17} aria-hidden="true" className="dark:hidden" />
      <Moon size={17} aria-hidden="true" className="hidden dark:block" />
    </button>
  );
}

/** Keeps the mobile browser chrome matching the page it is framing. */
function syncThemeColor(theme: Theme) {
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((tag) => tag.setAttribute("content", THEME_COLOR[theme]));
}
