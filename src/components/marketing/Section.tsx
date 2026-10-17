import type { ReactNode } from "react";
import { DrawBar } from "@/components/motion/Reveal";

/** Small label above a section heading, led by the skewed brand mark. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-rust-deep">
      <DrawBar />
      {children}
    </p>
  );
}

/**
 * Section and page headings, on the shared type scale. The name is kept from
 * when every heading ended in an orange full stop; that flourish is gone; on
 * every heading it read as a gimmick rather than a signature.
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
    <Tag className={`${size} max-w-3xl text-balance font-semibold text-ink ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * Standard vertical rhythm and column for a marketing section. Tinted
 * sections sit on white, the plain ones on the grey canvas, so alternating
 * them separates sections by surface rather than by a grey wash.
 */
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
        tinted ? "bg-surface" : ""
      }`}
    >
      {/* Narrow sections keep the same left edge as every other section and
          only cap their measure, so headings line up down the whole page. */}
      <div className="mx-auto max-w-page px-6 py-20 md:py-24 lg:px-8">
        {width === "narrow" ? <div className="max-w-3xl">{children}</div> : children}
      </div>
    </section>
  );
}
