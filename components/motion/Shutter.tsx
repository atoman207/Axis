"use client";

import { motion, useInView, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

type Props = {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** "mount" for frames at the top of a page. */
  trigger?: "mount" | "inView";
};

/** A rounded frame that opens upward like a shutter while its contents settle from a close-up. */
export default function Shutter({ children, delay = 0, className = "", trigger = "inView" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });

  return (
    <div
      ref={ref}
      className={`shutter ${className}`}
      data-trigger={trigger}
      data-in={trigger === "inView" && inView ? "" : undefined}
      style={{ "--shutter-delay": `${delay}s` } as CSSProperties}
    >
      <div className="shutter-inner h-full w-full">{children}</div>
    </div>
  );
}

type ParallaxProps = {
  src: string;
  alt?: string;
  sizes: string;
  priority?: boolean;
  /** Travel as a share of the frame's height. */
  amount?: number;
  className?: string;
};

/** Fills its (positioned, clipped) parent and drifts slower than the page as it scrolls past. */
export function ParallaxImage({ src, alt = "", sizes, priority = false, amount = 0.09, className = "" }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const travel = `${amount * 100}%`;
  const y = useTransform(scrollYProgress, [0, 1], [`-${travel}`, travel]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-x-0"
        style={{ top: `-${travel}`, bottom: `-${travel}`, y: reduced ? 0 : y }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
      </motion.div>
    </div>
  );
}
