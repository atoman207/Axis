"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState, type ReactNode } from "react";
import Rule from "@/components/motion/Rule";
import Shutter from "@/components/motion/Shutter";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import WorkCard from "@/components/WorkCard";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import type { PortfolioData } from "@/lib/portfolio/types";
import { OTHER_FILTER } from "@/lib/portfolio/types";
import { getCategoriesForFilter } from "@/lib/portfolio/utils";

const ALL_FILTER = "all";

/** Stack filter tab; the active pill glides between tabs instead of jumping. */
function FilterTab({ active, count, onClick, children }: { active: boolean; count: number; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative isolate flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-300 ${
        active ? "text-background" : "bg-surface text-sumi hover:bg-gold-200"
      }`}
    >
      {active && (
        <motion.span
          layoutId="works-filter-active"
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-sumi"
          transition={{ duration: 0.6, ease: EASE_OUT }}
        />
      )}
      {children}
      <span className={`text-xs tabular-nums ${active ? "" : "text-muted"}`}>{count}</span>
    </button>
  );
}

type Props = {
  portfolio: PortfolioData;
};

export default function Works({ portfolio }: Props) {
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [searchQuery, setSearchQuery] = useState("");
  const { t } = useI18n();

  const { skillCategories, totalProjectCount, otherProjectCount } = portfolio;

  const filteredCategories = useMemo(
    () => getCategoriesForFilter(portfolio, activeFilter, searchQuery),
    [portfolio, activeFilter, searchQuery]
  );

  const visibleProjectCount = useMemo(
    () => filteredCategories.reduce((count, category) => count + category.sites.length, 0),
    [filteredCategories]
  );

  const hasActiveFilters =
    activeFilter !== ALL_FILTER || searchQuery.trim().length > 0;

  return (
    <section id="works" className="section-padding relative scroll-mt-20 !pt-[clamp(3.5rem,7vw,6.5rem)]">
      <div className="wrap">
        <Reveal className="grid gap-x-10 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="relative lg:col-span-5">
            <label htmlFor="portfolio-search" className="sr-only">
              Search portfolio
            </label>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 left-6 h-5 w-5 -translate-y-1/2 text-sumi"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="portfolio-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t.works.searchPlaceholder}
              className="h-16 w-full rounded-full border-2 border-transparent bg-surface pr-6 pl-14 text-base text-sumi transition-colors duration-300 placeholder:text-faint focus:border-shu-600 focus:outline-none space:focus:border-shu-400"
            />
          </div>

          <div className="flex items-end justify-between gap-6 lg:col-span-7 lg:justify-end">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter(ALL_FILTER);
                  setSearchQuery("");
                }}
                className="mb-1 cursor-pointer text-sm font-medium text-sumi underline underline-offset-4 hover:text-accent"
              >
                Clear filters
              </button>
            )}
            <p className="font-en ml-auto text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.85] font-medium text-sumi tabular-nums lg:ml-0">
              {visibleProjectCount}
              <span className="ml-2 text-2xl tracking-normal text-muted">/{totalProjectCount}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-2">
          <FilterTab active={activeFilter === ALL_FILTER} count={totalProjectCount} onClick={() => setActiveFilter(ALL_FILTER)}>
            All
          </FilterTab>

          {skillCategories.map((category) => (
            <FilterTab
              key={category.id}
              active={activeFilter === category.id}
              count={category.sites.length}
              onClick={() => setActiveFilter(category.id)}
            >
              {category.label}
            </FilterTab>
          ))}

          <FilterTab active={activeFilter === OTHER_FILTER} count={otherProjectCount} onClick={() => setActiveFilter(OTHER_FILTER)}>
            Other
          </FilterTab>
        </Reveal>

        {/* switching stacks wipes the whole result set; typing a search just updates it */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: EASE_IN_OUT } }}
            className="mt-16 md:mt-24"
          >
            {filteredCategories.length === 0 ? (
              <div className="rounded-panel bg-surface px-6 py-24 text-center">
                <p className="text-2xl font-bold text-sumi">{t.works.emptyTitle}</p>
                <p className="mt-3 text-[0.9375rem] text-muted">{t.works.emptyBody}</p>
              </div>
            ) : (
              <div className="space-y-20 md:space-y-32">
                {filteredCategories.map((category) => (
                  <div key={category.id} className="relative pt-6 md:pt-8">
                    <Rule />
                    <Reveal className="mb-8 flex flex-col gap-2 md:mb-12 md:flex-row md:items-end md:justify-between">
                      <h2 className="font-en flex items-start text-[clamp(2.25rem,5vw,4.25rem)] leading-none font-medium text-sumi">
                        {category.label}
                        <span className="mt-[0.2em] ml-3 text-base leading-none font-medium tracking-normal text-muted tabular-nums">
                          {category.sites.length}
                        </span>
                      </h2>
                      <p className="text-sm text-muted">{category.stacks.join(" / ")}</p>
                    </Reveal>

                    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-14 xl:grid-cols-3">
                      {category.sites.map((site, siteIndex) => (
                        <Shutter key={site.id} delay={0.1 * (siteIndex % 3)} className="[--shutter-radius:0px]">
                          <WorkCard site={site} categoryLabel={category.label} stacks={category.stacks} />
                        </Shutter>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
