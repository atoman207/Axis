"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Shutter from "@/components/motion/Shutter";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";
import WorkCard from "@/components/WorkCard";
import type { PortfolioSite } from "@/lib/portfolio/types";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

export type FeaturedWork = PortfolioSite & { categoryLabel: string; stacks: string[] };

type Props = {
  works: FeaturedWork[];
  total: number;
};

const COLUMNS = [0, 1, 2];

/** Mobile: a short list + link to the full works page. */
function MobileWorks({ works }: { works: FeaturedWork[] }) {
  return (
    <div className="mt-12 grid grid-cols-1 gap-9 sm:grid-cols-2 sm:gap-6 md:hidden">
      {works.slice(0, 6).map((site) => (
        <Reveal key={site.id}>
          <WorkCard site={site} categoryLabel={site.categoryLabel} stacks={site.stacks} />
        </Reveal>
      ))}
    </div>
  );
}

/**
 * PC / tablet: every site in three columns, the middle one running at its own pace, with a
 * count alongside that follows the scroll. Plain page flow — nothing is pinned or hidden.
 */
function WorksWall({ works, total }: Props) {
  const { t } = useI18n();
  const wallRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [seen, setSeen] = useState(0);

  const { scrollYProgress } = useScroll({ target: wallRef, offset: ["start 70%", "end 70%"] });
  const drift = useTransform(scrollYProgress, [0, 1], [140, -140]);
  useMotionValueEvent(scrollYProgress, "change", (progress) => setSeen(Math.round(progress * works.length)));

  return (
    <div className="mt-20 hidden gap-x-10 gap-y-12 md:grid xl:grid-cols-12">
      <div className="xl:col-span-3">
        <div className="flex items-end justify-between gap-8 xl:sticky xl:top-32 xl:block">
          <p className="font-en flex items-baseline text-sumi tabular-nums" aria-hidden>
            <span className="text-[clamp(4.5rem,8vw,7.5rem)] leading-none font-medium">{seen}</span>
            <span className="ml-2 text-2xl text-muted">/{works.length}</span>
          </p>
          <SiteButton href="/works" tone="onDark" className="xl:mt-10">
            {t.home.works.link(total)}
          </SiteButton>
        </div>
      </div>

      <div ref={wallRef} className="grid grid-cols-3 items-start gap-5 lg:gap-7 xl:col-span-9">
        {COLUMNS.map((column) => (
          <motion.ul
            key={column}
            className={`space-y-9 lg:space-y-12 ${column === 1 ? "pt-24" : ""}`}
            style={column === 1 && !reduced ? { y: drift } : undefined}
          >
            {works
              .filter((_, i) => i % COLUMNS.length === column)
              .map((site) => (
                <li key={site.id}>
                  <Shutter delay={column * 0.08} className="[--shutter-radius:0px]">
                    <WorkCard site={site} categoryLabel={site.categoryLabel} stacks={site.stacks} />
                  </Shutter>
                </li>
              ))}
          </motion.ul>
        ))}
      </div>
    </div>
  );
}

/** Featured works on the home page, on an ink sheet laid over the page. */
export default function HomeWorks({ works, total }: Props) {
  const { t } = useI18n();
  const copy = t.home.works;
  if (works.length === 0) return null;

  return (
    <section data-theme="space" className="section-padding relative overflow-hidden rounded-panel bg-panel text-foreground md:overflow-clip">
      <div className="wrap">
        <SectionHeading eyebrow="Works" title={copy.title} lead={copy.lead} />
        <MobileWorks works={works} />
        <WorksWall works={works} total={total} />
        <Reveal className="mt-14 md:hidden">
          <SiteButton href="/works" tone="onDark">{copy.link(total)}</SiteButton>
        </Reveal>
      </div>
    </section>
  );
}
