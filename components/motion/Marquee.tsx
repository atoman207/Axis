"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

/** Wrap `value` into [min, max) — keeps the track looping without ever jumping visibly. */
function wrap(min: number, max: number, value: number) {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

type Props = {
  children: ReactNode;
  /** Percent of one copy per second; negative runs right-to-left. */
  speed: number;
  /** Lean with the scroll speed, like cloth in the wind. */
  skew?: boolean;
  className?: string;
};

/**
 * One endless row: drifts on its own, hurries along with the page's scroll, and turns with
 * its direction. Pauses off-screen. Only the first copy is exposed to assistive tech.
 */
export default function Marquee({ children, speed, skew = false, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "100px" });
  const reduced = usePrefersReducedMotion();

  const position = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const push = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const lean = useTransform(velocity, [-2400, 0, 2400], [7, 0, -7]);
  // four copies of the content; sliding by exactly one copy (25%) loops seamlessly
  const x = useTransform(position, (value) => `${wrap(-25, 0, value)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (!visible || reduced) return;
    const factor = push.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;
    const step = direction.current * speed * (delta / 1000);
    position.set(position.get() + step * (1 + Math.min(Math.abs(factor), 6)));
  });

  return (
    <div ref={ref} className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div
        className="flex shrink-0 whitespace-nowrap will-change-transform"
        style={{ x, skewX: skew && !reduced ? lean : 0 }}
      >
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
