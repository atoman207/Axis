"use client";

import { useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** A figure whose digits roll into place, like a counter wheel, the first time it is seen. */
export default function RollNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const digits = String(value).split("").map(Number);

  return (
    <span ref={ref} className="roll" data-in={inView ? "" : undefined}>
      <span className="sr-only">{value}</span>
      {digits.map((digit, i) => (
        <span key={i} aria-hidden className="roll-window">
          <span className="roll-wheel" style={{ "--digit": digit, "--i": i } as CSSProperties}>
            {DIGITS.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
