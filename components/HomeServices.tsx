"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import { services } from "@/components/Services";
import SiteButton, { DiscArrow } from "@/components/SiteButton";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/use-media-query";

/**
 * The service menu in brief; the full cards live on /service. On wide screens the page
 * pins and scrolling down carries the row sideways; elsewhere the row is simply swiped.
 */
export default function HomeServices() {
  const { t } = useI18n();
  const copy = t.home.services;

  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const pinned = !usePrefersReducedMotion() && wide;

  /** How far the row extends past the screen, in px. */
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !pinned) return;
    const measure = () => setTravel(Math.max(0, rail.scrollWidth - document.documentElement.clientWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);
  const sunLeft = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  /** Tabbing to something that is off to the side scrolls the page to where it is in view. */
  const revealFocused = (event: FocusEvent<HTMLElement>) => {
    const section = sectionRef.current;
    if (!pinned || !section || !event.target.matches(":focus-visible")) return;
    const card = event.target.closest<HTMLElement>("[data-card]");
    // undo the browser's own sideways scroll of the clipped row
    event.currentTarget.scrollLeft = 0;
    // the link beside the heading sits at the very start of the row
    const along = card ? Math.min(travel, Math.max(0, card.offsetLeft - 160)) : 0;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + along, behavior: "instant" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative mt-[clamp(5rem,12vw,11rem)]"
      style={pinned ? { height: `calc(100vh + ${travel}px)` } : undefined}
    >
      <div
        onFocus={revealFocused}
        className={
          pinned
            ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden"
            : "scrollbar-hide snap-x snap-proximity scroll-px-5 overflow-x-auto pb-4"
        }
      >
        <motion.div
          ref={railRef}
          style={pinned ? { x } : undefined}
          className={`flex w-max gap-4 px-[clamp(1.25rem,4vw,4rem)] md:gap-6 ${pinned ? "items-stretch" : ""}`}
        >
          <div className="flex w-[calc(100vw-2.5rem)] shrink-0 snap-start flex-col justify-between gap-10 pr-6 sm:w-[30rem] lg:w-[42rem]">
            <SectionHeading eyebrow="Service" title={copy.title} />
            <div>
              <p className="max-w-sm text-[0.9375rem] leading-[1.95] text-ink-soft md:text-base md:leading-[1.95]">{copy.lead}</p>
              <SiteButton href="/service" className="mt-7">{copy.link}</SiteButton>
            </div>
          </div>

          {services.map((service, i) => {
            const text = t.services.items[service.id];
            return (
              <Link
                key={service.id}
                href="/service"
                data-card
                className="group flex w-[80vw] max-w-[25rem] shrink-0 snap-start flex-col overflow-hidden rounded-panel bg-surface lg:h-[min(72vh,42rem)] lg:w-[27rem] lg:max-w-none"
              >
                <div className="relative aspect-[5/4] shrink-0 overflow-hidden lg:aspect-auto lg:h-[52%]">
                  <Image
                    src={service.bgSrc}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 432px, 80vw"
                    className="object-cover object-right transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-en text-[1.75rem] leading-tight font-medium text-sumi md:text-[2rem]">{service.title}</h3>
                    <span className="text-sm text-faint tabular-nums">{i + 1}/{services.length}</span>
                  </div>
                  {text.subtitle && <p className="mt-1.5 text-[0.9375rem] font-bold text-sumi">{text.subtitle}</p>}
                  <div className="mt-auto flex items-end justify-between gap-6 pt-6">
                    <p className="text-sm leading-[1.85] text-ink-soft">{text.description}</p>
                    <DiscArrow />
                  </div>
                </div>
              </Link>
            );
          })}
        </motion.div>

        {pinned && (
          <div aria-hidden className="wrap mt-[5vh]">
            <div className="relative h-px bg-line-strong">
              <motion.span className="sun absolute -top-1.5 -ml-1.5 !h-3 !w-3" style={{ left: sunLeft }} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
