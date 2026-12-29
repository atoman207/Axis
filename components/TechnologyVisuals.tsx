"use client";

import Image from "next/image";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";

const ICONS = [
  { src: "/technology/teamwork.png", key: "team" },
  { src: "/technology/globe.png", key: "connected" },
  { src: "/technology/growth.png", key: "growth" },
  { src: "/technology/shield.png", key: "quality" },
] as const;

// Next's optimizer hangs converting this PNG when the browser asks for AVIF/WebP,
// so the original file is served as-is. The four marks below optimize normally.
const ARCHITECTURE_SRC = "/technology/orbit-chip.png";

/** The Technology section artwork: the full-stack diagram, then four supporting marks. */
export default function TechnologyVisuals() {
  const { t } = useI18n();
  const copy = t.technology.visuals;

  return (
    <div>
      <Reveal className="mx-auto max-w-2xl">
        <div className="relative mx-auto aspect-square w-full max-w-[36rem]">
          <Image
            src={ARCHITECTURE_SRC}
            alt={copy.architecture}
            fill
            unoptimized
            loading="eager"
            sizes="(min-width: 768px) 576px, 90vw"
            className="object-contain"
          />
        </div>
        <p className="mt-5 text-center text-sm leading-relaxed text-muted md:text-base">{copy.architecture}</p>
      </Reveal>

      <ul className="mt-12 grid grid-cols-2 gap-8 md:mt-16 md:grid-cols-4 md:gap-10">
        {ICONS.map((item, i) => (
          <li key={item.key}>
            <Reveal delay={0.08 * i} className="flex flex-col items-center text-center">
              <div className="relative aspect-square w-full max-w-[13.5rem]">
                <Image
                  src={item.src}
                  alt={copy[item.key]}
                  fill
                  sizes="(min-width: 768px) 216px, 42vw"
                  className="object-contain"
                />
              </div>
              <p className="mt-4 text-sm font-medium text-sumi md:text-base">{copy[item.key]}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
