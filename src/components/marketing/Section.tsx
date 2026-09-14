import type { ReactNode } from "react";
import { DrawBar } from "@/components/motion/Reveal";

/** Small uppercase eyebrow with the skewed brand mark. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-rust-deep">
      <DrawBar />
      {children}
    </p>
  );
}

/**
 * A heading whose final full stop is set in the brand orange. Small detail,
 * but it's what makes the type feel deliberate rather than default.
 */
export function AccentHeading({
  children,
  as: Tag = "h2",
  className = "",
}: {
  children: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  const size = Tag === "h1" ? "text-4xl md:text-5xl" : "text-2xl md:text-3xl";
  return (
    <Tag className={`${size} font-semibold leading-tight tracking-tight ${className}`}>
      {children}
      <span className="text-rust" aria-hidden="true">
        .
      </span>
    </Tag>
  );
}

/** Standard vertical rhythm + max width for a marketing section. */
export function Section({
  children,
  id,
  tinted = false,
  bordered = true,
  width = "wide",
}: {
  children: ReactNode;
  id?: string;
  tinted?: boolean;
  bordered?: boolean;
  width?: "wide" | "narrow";
}) {
  return (
    <section
      id={id}
      className={`${id ? "scroll-mt-20 " : ""}${bordered ? "border-t border-line " : ""}${
        tinted ? "bg-clay/40" : ""
      }`}
    >
      <div
        className={`mx-auto px-6 py-16 md:py-20 ${width === "narrow" ? "max-w-3xl" : "max-w-5xl"}`}
      >
        {children}
      </div>
    </section>
  );
}
