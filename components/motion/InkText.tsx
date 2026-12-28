"use client";

import { useMotionValueEvent, useScroll } from "framer-motion";
import { useMemo, useRef, type CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

type Props = { text: string; className?: string };

/** Short runs of text: a Latin word, or up to three Japanese characters with their punctuation. */
const RUN = /\s+|[A-Za-z0-9.,'’&/%+\-–—“”"!?:;]+|[^\sA-Za-z0-9]{1,3}[、。！？」）・]*/gu;

/** A passage that is inked in, run by run, as the reader scrolls through it. */
export default function InkText({ text, className = "" }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();
  const runs = useMemo(() => text.match(RUN) ?? [text], [text]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 52%"] });

  // one style write per frame; each run works out its own opacity in CSS
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    ref.current?.style.setProperty("--ink", progress.toFixed(4));
  });

  return (
    <p
      ref={ref}
      className={`ink ${className}`}
      data-still={reduced ? "" : undefined}
      style={{ "--runs": runs.length } as CSSProperties}
    >
      {runs.map((run, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {run}
        </span>
      ))}
    </p>
  );
}
