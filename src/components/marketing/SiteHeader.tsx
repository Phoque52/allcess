"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV = [
  { label: "Platform", href: "/platform" },
  { label: "Checks", href: "/checks" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

const LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

/**
 * Terms and Privacy are the only two pages nobody browses for fun, so they
 * get one collapsed slot rather than two permanent ones. Written out here
 * instead of pulled from a headless UI library because the whole behaviour
 * is a click, an Escape and an outside click.
 */
function LegalMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const active = LEGAL.some((item) => item.href === pathname);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-1 transition-colors hover:text-rust-deep ${
          active ? "font-medium text-rust-deep" : "text-ink/70"
        }`}
      >
        Legal
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-36 origin-top-right rounded-md border border-line bg-surface py-1 shadow-lg"
        >
          {LEGAL.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2 text-sm transition-colors hover:bg-clay/40 ${
                pathname === item.href ? "font-medium text-rust-deep" : "text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-base font-semibold tracking-tight text-ink transition-colors hover:text-rust-deep sm:text-lg"
        >
          <span className="inline-block h-4 w-2 -skew-x-[12deg] bg-rust" aria-hidden="true" />
          Allcess
        </Link>

        {/* `lg` rather than `md`: six items plus the sign-up cluster no longer
            fit a tablet width without the nav colliding with the buttons. */}
        <nav aria-label="Main" className="hidden items-center gap-5 text-sm lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`transition-colors hover:text-rust-deep ${
                  active ? "font-medium text-rust-deep" : "text-ink/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <LegalMenu />
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden whitespace-nowrap rounded-sm border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink transition-all duration-150 hover:border-ink hover:bg-ink hover:text-cream active:scale-[0.97] sm:inline-block sm:px-4 sm:py-2"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            style={{ clipPath: "polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px)" }}
            className="whitespace-nowrap bg-rust px-3 py-1.5 text-sm font-bold text-on-rust shadow-[0_0_0_rgba(255,90,31,0)] transition-all duration-150 hover:bg-rust-dark hover:shadow-[0_0_18px_-2px_rgba(255,90,31,0.6)] active:scale-[0.97] sm:px-4 sm:py-2"
          >
            Sign up
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="rounded-sm p-1.5 text-ink transition-colors hover:bg-clay lg:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile" className="border-t border-line bg-canvas px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {[...NAV, { label: "Log in", href: "/login" }].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-sm px-2 py-2 text-sm text-ink/80 transition-colors hover:bg-clay hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {/* Flattened on mobile: a dropdown inside an already-open drawer is
              a second layer for no gain. */}
          <p className="mt-3 border-t border-line px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-ink/60">
            Legal
          </p>
          <ul className="mt-1 space-y-1">
            {LEGAL.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-sm px-2 py-2 text-sm text-ink/80 transition-colors hover:bg-clay hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
