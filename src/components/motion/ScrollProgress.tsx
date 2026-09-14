"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * A thin orange rule across the top that fills as you move down the page.
 * Reads as an instrument readout rather than decoration, which is the point.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 240, damping: 34, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 top-0 z-[70] h-0.5 w-full origin-left bg-rust motion-reduce:hidden"
    />
  );
}
