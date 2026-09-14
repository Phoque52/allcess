"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Reveals children with a small upward fade the first time they scroll into
 * view. A leaf client component so pages that use it (mostly Server
 * Components) don't need to become client components themselves.
 */
export function FadeIn({
  children,
  delay = 0,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
