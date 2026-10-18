"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";
import { btnPrimarySm, btnGhost } from "@/lib/styles";

const NAV = [
  { label: "Platform", href: "/platform" },
  { label: "Checks", href: "/checks" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
  { label: "Articles", href: "/articles" },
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
        className={`inline-flex h-9 items-center gap-1 rounded-md px-3 font-medium transition-colors hover:bg-clay hover:text-ink ${
          active ? "text-ink" : "text-ink/70"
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
          className="absolute right-0 z-50 mt-1 w-40 origin-top-right rounded-lg border border-line bg-surface p-1 shadow-lg"
        >
          {LEGAL.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`block rounded-md px-3 py-2 text-sm transition-colors hover:bg-clay ${
                pathname === item.href ? "font-medium text-ink" : "text-ink/80"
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
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 rounded-md">
          <Logo />
        </Link>

        {/* `lg` rather than `md`: six items plus the sign-up cluster no longer
            fit a tablet width without the nav colliding with the buttons. */}
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-md px-3 font-medium transition-colors hover:bg-clay hover:text-ink ${
                  active ? "text-ink" : "text-ink/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <LegalMenu />
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={`${btnGhost} hidden h-9 px-3 sm:inline-flex`}>
            Log in
          </Link>
          <Link href="/signup" className={btnPrimarySm}>
            Sign up
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink transition-colors hover:bg-clay lg:hidden"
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
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-ink/80 transition-colors hover:bg-clay hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {/* Flattened on mobile: a dropdown inside an already-open drawer is
              a second layer for no gain. */}
          <p className="mt-3 border-t border-line px-3 pt-3 text-xs font-medium text-ink/60">
            Legal
          </p>
          <ul className="mt-1 space-y-1">
            {LEGAL.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-ink/80 transition-colors hover:bg-clay hover:text-ink"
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
