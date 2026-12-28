"use client";

import { useI18n } from "@/components/PreferencesProvider";
import CharReveal from "@/components/motion/CharReveal";
import Reveal from "@/components/Reveal";
import SectionEyebrow from "@/components/SectionEyebrow";
import { COMPANY } from "@/lib/company";

/** The representative's message. In Japanese the title is set vertically and stays beside the text. */
export default function About() {
  const { lang, t } = useI18n();

  return (
    <section id="about" className="section-padding relative scroll-mt-20">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionEyebrow className="mb-8">Message</SectionEyebrow>
            <h2
              className={`font-bold text-sumi ${
                lang === "ja"
                  ? "text-3xl leading-snug lg:tate lg:text-[clamp(3.5rem,6vw,5.5rem)] lg:leading-tight lg:tracking-[0.08em]"
                  : "text-[clamp(2.25rem,5vw,4.5rem)] leading-tight"
              }`}
            >
              {lang === "ja" ? (
                <Reveal y={90}>{t.about.title}</Reveal>
              ) : (
                <CharReveal lines={[t.about.title]} />
              )}
            </h2>
          </div>
        </div>

        <div className="space-y-7 text-base leading-[2.1] text-ink-soft md:text-lg md:leading-[2.1] lg:col-span-7">
          {t.about.intro.map((paragraph) => (
            <Reveal key={paragraph}>
              <p>
                {paragraph.split("\n").map((line, index) => (
                  <span key={line}>
                    {index > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            </Reveal>
          ))}

          <Reveal>
            <p className="flex flex-col items-end gap-1.5 pt-8 text-right leading-normal">
              <span className="text-sm text-muted">{COMPANY.name}</span>
              <span className="flex items-baseline gap-4">
                <span className="text-sm text-ink-soft">{t.about.signatureTitle}</span>
                <span className="text-2xl font-bold text-sumi md:text-3xl">{COMPANY.representative}</span>
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
