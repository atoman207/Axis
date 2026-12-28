"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import CharReveal from "@/components/motion/CharReveal";
import { useI18n } from "@/components/PreferencesProvider";
import SiteButton from "@/components/SiteButton";
import { COMPANY } from "@/lib/company";
import { usePrefersReducedMotion } from "@/lib/use-media-query";

const riseAfter = (seconds: number) => ({ "--rise-delay": `${seconds}s` }) as CSSProperties;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { lang, t } = useI18n();
  const reduced = usePrefersReducedMotion();

  // Scrolling away: the frame shrinks back from the page while the footage keeps pushing in.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.25]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    // Reduced motion: hold the first frame instead of looping footage.
    if (reduced) {
      video.pause();
      return;
    }
    const play = () => {
      video.play().catch(() => {});
    };
    play();
    video.addEventListener("ended", play);
    return () => video.removeEventListener("ended", play);
  }, [reduced]);

  return (
    <section ref={sectionRef} id="home" data-hero-section className="p-3 md:p-5">
      <motion.div style={reduced ? undefined : { scale: frameScale }} className="origin-bottom">
        <div
          data-theme="space"
          className="hero-frame relative isolate flex min-h-[calc(100svh-1.5rem)] items-end overflow-hidden bg-[#111215] text-white md:min-h-[max(38rem,calc(100svh-2.5rem))]"
        >
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-20"
            style={reduced ? undefined : { scale: videoScale }}
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback"
              aria-hidden
            >
              <source src="/ai-engineer-01-morning.mp4" type="video/mp4" />
            </video>
          </motion.div>

          {/* keeps the copy readable over any frame of the footage */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[#111215]/35" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#111215]/90 via-[#111215]/45 to-transparent" />

          {/* 縦書き — the company name, set as on a noren */}
          {lang === "ja" && (
            <p
              aria-hidden
              className="tate rise-in absolute top-28 right-6 text-sm font-medium tracking-[0.3em] text-white/90 md:top-36 md:right-12 md:text-base"
              style={riseAfter(1.2)}
            >
              {COMPANY.name}
            </p>
          )}

          <motion.div
            className="w-full px-6 pt-32 pb-8 md:px-12 md:pb-12"
            style={reduced ? undefined : { y: copyY }}
          >
            <h1 className="text-[clamp(2.6rem,7.6vw,7.5rem)] leading-[1.22] font-bold tracking-[-0.01em] text-white">
              <CharReveal lines={t.hero.title} trigger="mount" delay={0.75} step={0.045} />
            </h1>

            <div className="mt-6 flex flex-col gap-8 md:mt-8 lg:flex-row lg:items-end lg:justify-between">
              <div
                className="rise-in max-w-2xl space-y-1 text-[0.9375rem] leading-[1.9] text-white/90 md:text-base md:leading-[1.9]"
                style={riseAfter(1.35)}
              >
                {t.hero.lead.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="rise-in flex shrink-0 flex-wrap gap-3" style={riseAfter(1.5)}>
                <SiteButton href="/contact" tone="primary">{t.hero.ctaContact}</SiteButton>
                <SiteButton href="/works" tone="onDark">{t.hero.ctaWorks}</SiteButton>
              </div>
            </div>

            <ul
              className="rise-in mt-8 flex flex-wrap gap-x-6 gap-y-2 pl-16 text-[0.8125rem] font-medium text-white/90 md:mt-10 md:gap-x-9 md:pl-0 md:text-sm"
              style={riseAfter(1.65)}
            >
              {t.hero.tags.map((tag) => (
                <li key={tag} className="flex items-center gap-2">
                  <span aria-hidden className="sun !h-1.5 !w-1.5" />
                  {tag}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
