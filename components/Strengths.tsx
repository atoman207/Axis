"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

/** From paper to ink, one sheet at a time. */
const SHEETS = [
  "bg-surface text-sumi",
  "bg-[#dde5ff] text-[#121317]",
  "bg-shu-600 text-white",
  "bg-[#111215] text-white space:bg-[#2a2d34]",
];

type SheetProps = {
  index: number;
  count: number;
  progress: MotionValue<number>;
  title: string;
  body: string;
  still: boolean;
};

function Sheet({ index, count, progress, title, body, still }: SheetProps) {
  // each sheet settles back a little as the ones after it are laid on top
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * 0.035]);

  return (
    <li className="md:sticky" style={{ top: `calc(6.5rem + ${index * 1.1}rem)` }}>
      <motion.div
        style={still ? undefined : { scale }}
        className={`flex min-h-[20rem] origin-top flex-col justify-between gap-12 rounded-panel p-7 md:min-h-[26rem] md:p-12 ${SHEETS[index % SHEETS.length]}`}
      >
        <span className="font-en text-[clamp(4rem,9vw,8rem)] leading-[0.8] font-medium">{index + 1}</span>
        <div className="grid gap-4 md:grid-cols-12 md:items-end md:gap-8">
          <h3 className="text-2xl leading-[1.4] font-bold md:col-span-6 md:text-[2.25rem]">{title}</h3>
          <p className="text-[0.9375rem] leading-[1.95] md:col-span-6 md:text-base md:leading-[1.95]">{body}</p>
        </div>
      </motion.div>
    </li>
  );
}

export default function Strengths() {
  const { t } = useI18n();
  const copy = t.home.strengths;
  const listRef = useRef<HTMLOListElement>(null);
  const still = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 20%", "end 80%"] });

  return (
    <section className="section-padding relative">
      <div className="wrap">
        <SectionHeading eyebrow="Strength" title={copy.title} className="mb-14 md:mb-20" />

        <ol ref={listRef} className="space-y-4 md:space-y-[12vh]">
          {copy.items.map((item, i) => (
            <Sheet
              key={item.title}
              index={i}
              count={copy.items.length}
              progress={scrollYProgress}
              title={item.title}
              body={item.body}
              still={still}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
