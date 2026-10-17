"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-triggered reveal: a short fade with an 8px rise, the same for every
 * direction. It used to slide in from the left or right; sideways motion on
 * every section read as busy, and a quiet, uniform entrance keeps attention
 * on the content.
 *
 * `motion-reduce` is handled by framer-motion's own reduced-motion support,
 * which drops the transform and leaves the opacity change.
 */
type Direction = "up" | "left" | "right";

const OFFSETS: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 8 },
  left: { y: 8 },
  right: { y: 8 },
};

export function Reveal({
  children,
  delay = 0,
  from = "up",
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  from?: Direction;
  className?: string;
  /**
   * Element to render as. Needed because wrapping an <li> in a <div> breaks
   * the list: the <ol> no longer directly contains list items, which screen
   * readers rely on to announce "list, 3 items". Our own scanner flags it.
   */
  as?: "div" | "li";
}) {
  const Motion = as === "li" ? motion.li : motion.div;
  return (
    <Motion
      className={className}
      initial={{ opacity: 0, ...OFFSETS[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.12), ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Motion>
  );
}

/**
 * The small skewed bar from the logo, used as the leading mark on section
 * labels. Static: it's a brand mark, not an event.
 */
export function DrawBar() {
  return (
    <span aria-hidden="true" className="inline-block h-3 w-1.5 shrink-0 -skew-x-[12deg] bg-rust" />
  );
}
