"use client";

import CharReveal from "@/components/motion/CharReveal";
import Suminagashi from "@/components/motion/Suminagashi";
import { useI18n } from "@/components/PreferencesProvider";
import SiteButton from "@/components/SiteButton";

export default function NotFoundMessage() {
  const { t } = useI18n();

  return (
    <section data-hero-section className="p-3 md:p-5">
      <div
        data-theme="space"
        className="relative isolate flex min-h-[calc(100svh-2.5rem)] flex-col justify-end overflow-hidden rounded-panel bg-[#111215] px-6 pt-32 pb-10 text-white md:px-14 md:pb-14"
      >
        <Suminagashi className="-z-10" />
        <p aria-hidden className="font-en text-[clamp(8rem,34vw,30rem)] leading-[0.8] font-medium">
          <CharReveal lines={["404"]} trigger="mount" delay={0.3} step={0.1} />
        </p>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold md:text-4xl">{t.notFound.title}</h1>
            <p className="mt-4 text-[0.9375rem] leading-[1.95] text-white/85 md:text-base">{t.notFound.body}</p>
          </div>
          <SiteButton href="/" tone="onDark" className="self-start md:self-auto">
            {t.notFound.back}
          </SiteButton>
        </div>
      </div>
    </section>
  );
}
