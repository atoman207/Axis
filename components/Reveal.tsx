"use client";

import { motion, useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";

type Props = {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Distance travelled upward, in px. */
  y?: number;
};

/** Brings its children up into place the first time they scroll into view. */
export default function Reveal({ children, delay = 0, className, y = 44 }: Props) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, delay, ease: EASE_OUT, opacity: { duration: 0.6, delay } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
