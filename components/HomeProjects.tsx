"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import Shutter from "@/components/motion/Shutter";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import { COMPANY } from "@/lib/company";
import { HOME_PROJECTS, type HomeProjectId } from "@/lib/home-projects";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Plays only while on screen — the looping videos would otherwise keep decoding
 * off-screen and drain phones. Reduced motion shows a still frame instead.
 */
function AutoPlayVideo({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (prefersReducedMotion()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="block aspect-video w-full object-cover"
      muted
      loop
      playsInline
      preload="metadata"
      controls={false}
      disablePictureInPicture
      controlsList="nodownload nofullscreen noremoteplayback"
      aria-label={title}
    >
      {/* #t: show a real first frame before playback starts (iOS shows black otherwise) */}
      <source src={`${src}#t=0.1`} type="video/mp4" />
    </video>
  );
}

/** Uneven rows — wide + narrow, narrow + wide, then three — so the wall never reads as a table. */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"];

/** Project demo videos. */
export default function HomeProjects() {
  const { t } = useI18n();
  const copy = t.home.projects;

  return (
    <section className="section-padding relative">
      <div className="wrap">
        <SectionHeading eyebrow="Project" title={copy.title} lead={copy.lead} className="mb-14 md:mb-20" />

        <ul className="grid grid-cols-1 items-end gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-16">
          {HOME_PROJECTS.map((project, i) => {
            const name = copy.names[project.id as HomeProjectId];
            return (
              <li key={project.id} className={SPANS[i % SPANS.length]}>
                <article>
                  <Shutter delay={(i % 2) * 0.12} className="relative bg-ai-950">
                    <AutoPlayVideo src={project.src} title={name} />
                    <div className="pointer-events-none absolute top-[6%] left-[3.4%] flex aspect-square w-[12.5%] items-center justify-center overflow-hidden rounded-[22%] bg-[#00040e]">
                      <Image
                        src={COMPANY.logo}
                        alt={COMPANY.brand}
                        width={96}
                        height={96}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </Shutter>
                  <h3 className="mt-5 text-base leading-normal font-bold text-sumi md:text-xl">{name}</h3>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
