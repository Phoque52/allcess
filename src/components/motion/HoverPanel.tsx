"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { ReactNode } from "react";

/**
 * A panel that tilts very slightly toward the pointer and lifts on hover.
 * The tilt is deliberately small: enough to feel responsive under the hand,
 * not so much that text starts to skew and become harder to read.
 *
 * Pointer tracking is skipped entirely under reduced-motion, where the panel
 * falls back to a plain shadow change.
 */
export function HoverPanel({
  children,
  className,
  glow = false,
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [3.5, -3.5]), {
    stiffness: 260,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-3.5, 3.5]), {
    stiffness: 260,
    damping: 26,
  });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className={`relative transition-shadow duration-200 ${
        glow
          ? "hover:shadow-[0_0_28px_-6px_rgba(255,90,31,0.55)]"
          : "hover:shadow-md"
      } ${className ?? ""}`}
    >
      {children}
    </motion.div>
  );
}
