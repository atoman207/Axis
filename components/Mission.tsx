"use client";

import CharReveal from "@/components/motion/CharReveal";
import InkText from "@/components/motion/InkText";
import Shutter, { ParallaxImage } from "@/components/motion/Shutter";
import Suminagashi from "@/components/motion/Suminagashi";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionEyebrow from "@/components/SectionEyebrow";

/** Card photos — numbered assets mapped in reverse (1st card → 6, …, 6th → 1). */
const values = [
  { key: "innovation", title: "Innovation", image: "/skillcard/value-6.png" },
  { key: "quality", title: "Quality", image: "/skillcard/value-5.png" },
  { key: "trust", title: "Trust", image: "/skillcard/value-4.png" },
  { key: "speed", title: "Speed", image: "/skillcard/value-3.png" },
  { key: "ownership", title: "Ownership", image: "/skillcard/value-2.png" },
  { key: "learning", title: "Continuous Learning", image: "/skillcard/value-1.png" },
] as const;

const STATEMENT = "text-[clamp(1.9rem,6vw,5.75rem)] leading-[1.3] font-bold";

export default function Mission() {
  const { t } = useI18n();

  return (
    <>
      <section className="section-padding relative">
        <div className="wrap">
          <SectionEyebrow className="mb-8">Mission</SectionEyebrow>
          <h2 className={`${STATEMENT} text-sumi`}>
            <CharReveal lines={[[{ text: t.mission.headingLead }, { text: t.mission.headingAccent, className: "text-accent" }]]} step={0.035} />
          </h2>
          <div className="mt-12 grid lg:mt-16 lg:grid-cols-12">
            <div className="space-y-4 text-lg leading-[2] font-medium text-sumi md:text-xl md:leading-[2] lg:col-span-7 lg:col-start-6">
              {t.mission.body.map((paragraph) => (
                <InkText key={paragraph} text={paragraph} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-3 md:px-5">
        <div data-theme="space" className="relative isolate overflow-hidden rounded-panel bg-shu-700 px-6 py-20 text-white md:px-14 md:py-36">
          <Suminagashi className="-z-10" ink={[0.086, 0.212, 0.769]} tint={[0.75, 0.82, 1]} />
          <SectionEyebrow className="mb-8 !text-white">Vision</SectionEyebrow>
          <h2 className={STATEMENT}>
            <CharReveal lines={[t.mission.visionLead + t.mission.visionAccent + t.mission.visionTail]} step={0.035} />
          </h2>
          <Reveal delay={0.2} className="mt-10 max-w-2xl space-y-3 text-base leading-[2] text-white md:mt-14 md:text-lg md:leading-[2]">
            {t.mission.visionBody.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section-padding relative !pb-0">
        <div className="wrap">
          <p className="font-en mb-14 text-[clamp(3.25rem,10.4vw,8.75rem)] leading-[0.95] font-medium text-sumi md:mb-20">
            <CharReveal lines={["Value"]} step={0.05} />
          </p>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
            {values.map((value, i) => (
              <li key={value.key}>
                <Shutter delay={(i % 3) * 0.12} className="relative aspect-[3/2]">
                  <ParallaxImage src={value.image} sizes="(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw" />
                </Shutter>
                <Reveal delay={0.1 + (i % 3) * 0.1} className="mt-5">
                  <h3 className="font-en text-[1.75rem] leading-tight font-medium text-sumi md:text-[2rem]">{value.title}</h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-[1.9] text-ink-soft">{t.mission.values[value.key]}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
