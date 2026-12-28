"use client";

import CharReveal from "@/components/motion/CharReveal";
import Suminagashi from "@/components/motion/Suminagashi";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionEyebrow from "@/components/SectionEyebrow";
import SiteButton from "@/components/SiteButton";
import { COMPANY } from "@/lib/company";

/** Closing call-to-action at the foot of each page, over moving ink. */
export default function ContactCta() {
  const { t } = useI18n();
  const cta = t.home.cta;

  return (
    <section className="px-3 pb-3 md:px-5 md:pb-5">
      <div
        data-theme="space"
        className="relative isolate flex min-h-[36rem] flex-col justify-between gap-16 overflow-hidden rounded-panel bg-[#111215] px-6 py-10 text-white md:min-h-[44rem] md:px-14 md:py-14"
      >
        <Suminagashi className="-z-10" />

        <SectionEyebrow>Contact</SectionEyebrow>

        <div>
          <h2 className="text-[clamp(2.1rem,6.4vw,6rem)] leading-[1.25] font-bold text-white">
            <CharReveal lines={[cta.title]} delay={0.1} step={0.035} />
          </h2>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
            <Reveal delay={0.15} className="space-y-2 text-[0.9375rem] leading-[1.95] text-white/85 md:text-base md:leading-[1.95] lg:col-span-6">
              {cta.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="pt-4 text-[0.8125rem] text-white/70">
                {cta.lancersLabel}
                <a
                  href={COMPANY.lancersUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-white underline underline-offset-4 transition-colors hover:text-shu-300"
                >
                  {cta.lancers}
                </a>
                <span aria-hidden className="mx-3 text-white/35">/</span>
                {cta.note}
              </p>
            </Reveal>

            <Reveal delay={0.25} className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
              <SiteButton href="/contact" tone="primary">{cta.contact}</SiteButton>
              <SiteButton href="/works" tone="onDark">{cta.works}</SiteButton>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
