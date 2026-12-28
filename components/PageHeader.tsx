"use client";

import Link from "next/link";
import CharReveal from "@/components/motion/CharReveal";
import Shutter, { ParallaxImage } from "@/components/motion/Shutter";
import { useI18n } from "@/components/PreferencesProvider";
import type { PageKey } from "@/lib/i18n/dictionaries";

// Set very large above the localized title, in both languages.
const WORDS: Record<PageKey, string> = {
  about: "Company",
  career: "Careers",
  contact: "Contact",
  service: "Service",
  technology: "Technology",
  works: "Works",
  privacy: "Privacy",
};

interface Props {
  page: PageKey;
  /** Photo in the frame under the title (e.g. /sites/bg/company_bg.png). */
  backgroundImage?: string;
}

export default function PageHeader({ page, backgroundImage }: Props) {
  const { t } = useI18n();
  const { title, desc } = t.pageHeader[page];

  return (
    <section data-hero-section className="relative pt-32 md:pt-44">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="rise-in flex items-center gap-2.5 text-[0.8125rem] text-muted">
          <Link href="/" className="transition-colors hover:text-sumi">
            {t.nav.home}
          </Link>
          <span aria-hidden className="sun !h-1 !w-1" />
          <span className="text-sumi">{title}</span>
        </nav>

        <p aria-hidden className="font-en mt-6 -ml-[0.04em] text-[clamp(3.9rem,15.5vw,14.5rem)] leading-[0.92] font-medium text-sumi md:mt-8">
          <CharReveal lines={[WORDS[page]]} trigger="mount" delay={0.15} step={0.045} />
        </p>

        <div className="mt-8 grid gap-x-10 gap-y-5 md:mt-12 md:grid-cols-12 md:items-start">
          <h1 className="flex items-center gap-3.5 text-2xl leading-snug font-bold text-sumi md:col-span-6 md:text-[2.25rem]">
            <span aria-hidden className="sun !h-2.5 !w-2.5" />
            <CharReveal lines={[title]} trigger="mount" delay={0.45} />
          </h1>
          <p
            className="rise-in max-w-xl text-[0.9375rem] leading-[1.95] text-ink-soft md:col-span-6 md:text-base md:leading-[1.95]"
            style={{ "--rise-delay": "0.6s" } as React.CSSProperties}
          >
            {desc}
          </p>
        </div>
      </div>

      {backgroundImage && (
        <div className="mt-12 px-3 md:mt-16 md:px-5">
          <Shutter
            trigger="mount"
            delay={0.35}
            className="relative aspect-[4/3] [--shutter-radius:var(--radius-panel)] sm:aspect-[2/1] lg:aspect-[5/2]"
          >
            <ParallaxImage src={backgroundImage} sizes="100vw" priority amount={0.07} />
          </Shutter>
        </div>
      )}
    </section>
  );
}
