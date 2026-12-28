"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { EASE_OUT } from "@/lib/motion";

type Props = {
  children: string;
  className?: string;
  delay?: number;
};

/** Small section label: the vermilion dot lands, then the word slides out from behind it. */
export default function SectionEyebrow({ children, className = "", delay = 0 }: Props) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const state = inView ? "shown" : "hidden";

  return (
    <p ref={ref} className={`flex w-fit items-center gap-2.5 text-sm font-medium text-sumi ${className}`}>
      <motion.span
        aria-hidden
        className="sun"
        initial="hidden"
        animate={state}
        variants={{ hidden: { scale: 0 }, shown: { scale: 1 } }}
        transition={{ type: "spring", stiffness: 420, damping: 16, delay }}
      />
      <span className="overflow-hidden">
        <motion.span
          className="block"
          initial="hidden"
          animate={state}
          variants={{ hidden: { x: "-105%" }, shown: { x: "0%" } }}
          transition={{ duration: 0.9, delay: delay + 0.12, ease: EASE_OUT }}
        >
          {children}
        </motion.span>
      </span>
    </p>
  );
}
