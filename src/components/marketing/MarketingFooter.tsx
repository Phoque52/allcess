import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-meta";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Platform", href: "/platform" },
      { label: "What we check", href: "/checks" },
      { label: "Security", href: "/security" },
      { label: "Pricing", href: "/pricing" },
      { label: "About", href: "/about" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Create an account", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-clay/30">
      <div className="mx-auto max-w-5xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <p className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span
                className="inline-block h-4 w-2 -skew-x-[12deg] bg-rust"
                aria-hidden="true"
              />
              Allcess
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/70">
              Automated accessibility scanning for small stores. We tell you what we found
              and how to fix it, and we don&apos;t pretend that&apos;s the same as compliance.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink/60">
                {column.title}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ink/70 transition-colors hover:text-rust-deep"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink/60">
          <p>© {new Date().getFullYear()} Allcess</p>
          {/* PLACEHOLDER: registered company name and address go here once the
              entity exists. Terms already name Türkiye as the jurisdiction. */}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="transition-colors hover:text-rust-deep"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}
