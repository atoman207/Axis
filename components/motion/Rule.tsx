"use client";

import { motion } from "framer-motion";
import { EASE_IN_OUT } from "@/lib/motion";

/** Hairline along the top of its (positioned) parent that draws itself from the left. */
export default function Rule({ delay = 0, className = "bg-line-strong" }: { delay?: number; className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 h-px origin-left ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.3, delay, ease: EASE_IN_OUT }}
    />
  );
}
