"use client";

import { motion } from "framer-motion";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import { useGsap } from "@/lib/gsap";
import { EASE_OUT } from "@/lib/motion";
import { japanIcon } from "@/lib/tech-icons";

const STAGES = [
  { key: "requirement", title: "Requirement",  icon: japanIcon("scroll") },
  { key: "architecture", title: "Architecture", icon: japanIcon("pagoda") },
  { key: "design", title: "Design",       icon: japanIcon("crane") },
  { key: "development", title: "Development",  icon: japanIcon("soroban") },
  { key: "testing", title: "Testing",      icon: japanIcon("stamp") },
  { key: "deployment", title: "Deployment",   icon: japanIcon("shinkansen") },
  { key: "maintenance", title: "Maintenance",  icon: japanIcon("bonsai") },
] as const;

/** Layout position of `el` inside `ancestor`, ignoring transforms (entrance animations move things). */
function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
}

/**
 * The seven development stages joined by a line that fills as you scroll —
 * left to right on desktop, top to bottom on phones — inking each stage it reaches.
 */
export default function DevFlow() {
  const { t } = useI18n();
  const listRef = useRef<HTMLOListElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  /** Where each stage sits along the track, 0 → 1. */
  const stopsRef = useRef<number[]>([]);

  // Lay the track from the first stage's centre to the last one's, in whichever direction the list runs.
  useLayoutEffect(() => {
    const list = listRef.current;
    const track = trackRef.current;
    if (!list || !track) return;

    const measure = () => {
      const nodes = Array.from(list.querySelectorAll<HTMLElement>("[data-node]"));
      if (nodes.length < 2) return;
      const centers = nodes.map((node) => offsetWithin(node, list));
      const first = centers[0];
      const last = centers[centers.length - 1];
      const horizontal = Math.abs(last.x - first.x) > Math.abs(last.y - first.y);
      const span = (horizontal ? last.x - first.x : last.y - first.y) || 1;

      track.dataset.axis = horizontal ? "x" : "y";
      track.style.left = `${first.x}px`;
      track.style.top = `${first.y}px`;
      track.style.width = horizontal ? `${span}px` : "";
      track.style.height = horizontal ? "" : `${span}px`;
      stopsRef.current = centers.map((c) => (horizontal ? c.x - first.x : c.y - first.y) / span);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useGsap(listRef, ({ gsap, reduced }) => {
    const list = listRef.current;
    if (!list) return;
    const stages = Array.from(list.querySelectorAll<HTMLElement>("[data-stage]"));

    const apply = (progress: number) => {
      list.style.setProperty("--flow", progress.toFixed(4));
      list.style.setProperty("--flow-head", progress > 0.002 && progress < 0.998 ? "1" : "0");
      stages.forEach((stage, i) => {
        const stop = stopsRef.current[i] ?? 1;
        stage.toggleAttribute("data-reached", progress > 0.001 && progress >= stop - 0.005);
      });
    };

    if (reduced) {
      apply(1);
      return;
    }

    const state = { progress: 0 };
    apply(0);
    gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: () => apply(state.progress),
      scrollTrigger: { trigger: list, start: "top 78%", end: "bottom 45%", scrub: 0.8 },
    });
  }, []);

  return (
    <div>
      <SectionHeading eyebrow="Flow" title={t.technology.flowTitle} lead={t.technology.flowLead} as="h3" className="mb-16 md:mb-24" />

      <ol ref={listRef} className="relative grid grid-cols-1 gap-10 lg:grid-cols-7 lg:gap-4">
        <span ref={trackRef} aria-hidden className="flow-track" data-axis="y">
          <span className="flow-fill" />
          <span className="flow-head" />
        </span>

        {STAGES.map((stage, i) => (
          <motion.li
            key={stage.key}
            data-stage
            initial={{ opacity: 0, y: 48 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1.1, delay: 0.06 * i, ease: EASE_OUT }}
            className="group relative flex items-start gap-6 lg:flex-col lg:gap-7"
          >
            {/* the disc fills with ink the moment the line arrives */}
            <span
              data-node
              className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface text-sumi transition-colors duration-500 group-data-[reached]:text-background lg:h-20 lg:w-20"
            >
              <span
                aria-hidden
                className="absolute inset-0 scale-0 rounded-full bg-sumi transition-transform duration-700 ease-out-expo group-data-[reached]:scale-105"
              />
              <span
                aria-hidden
                className="icon-mask relative h-8 w-8 lg:h-10 lg:w-10"
                style={{ "--icon": `url(${stage.icon})` } as CSSProperties}
              />
            </span>

            <div>
              <p className="font-en text-xl font-medium text-sumi lg:text-[1.35rem]">
                {i + 1}. {stage.title}
              </p>
              <p className="mt-2 text-sm leading-[1.8] text-muted">{t.technology.flow[stage.key]}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
