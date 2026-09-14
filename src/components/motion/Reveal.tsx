"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-triggered reveals with a bit more character than a plain fade:
 * content slides in along one axis and settles, the way panels snap into
 * place in the instrumentation UIs this design borrows from.
 *
 * `motion-reduce` is handled by framer-motion's own reduced-motion support,
 * which drops the transform and leaves the opacity change.
 */
type Direction = "up" | "left" | "right";

const OFFSETS: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 24 },
  left: { x: -28 },
  right: { x: 28 },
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
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Motion>
  );
}

/**
 * A short orange rule that draws itself in from zero width when scrolled to.
 * Used as the leading mark on section labels.
 */
export function DrawBar({ delay = 0 }: { delay?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-rust"
      initial={{ scaleY: 0, opacity: 0 }}
      whileInView={{ scaleY: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      style={{ originY: 1 }}
    />
  );
}
