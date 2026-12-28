"use client";

import MapEmbed from "@/components/MapEmbed";
import Rule from "@/components/motion/Rule";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";
import { COMPANY, GOOGLE_MAP_URL } from "@/lib/company";

/** Office address, nearest stations and the Google Map. */
export default function Access() {
  const { t } = useI18n();

  return (
    <section id="access" className="section-padding relative scroll-mt-20 !pt-0">
      <div className="wrap">
        <SectionHeading
          eyebrow="Access"
          title={t.access.title}
          action={
            <SiteButton href={GOOGLE_MAP_URL} external>
              {t.access.openMap}
            </SiteButton>
          }
          className="mb-12 md:mb-16"
        />

        <Reveal>
          <MapEmbed className="h-[360px] md:h-[520px]" />
        </Reveal>

        <dl className="mt-10 grid gap-x-8 gap-y-8 text-[0.9375rem] md:mt-14 md:grid-cols-2">
          <div className="relative pt-6">
            <Rule />
            <dt className="mb-3 font-bold text-sumi">{t.access.addressLabel}</dt>
            <dd className="leading-[1.9] text-ink-soft">
              {COMPANY.name}
              <br />
              {t.access.address}
            </dd>
          </div>
          <div className="relative pt-6">
            <Rule delay={0.12} />
            <dt className="mb-3 font-bold text-sumi">{t.access.stationsLabel}</dt>
            <dd className="text-ink-soft">
              <ul className="space-y-1.5 leading-[1.9]">
                {t.access.stations.map((station) => (
                  <li key={station} className="flex gap-3">
                    <span aria-hidden className="sun mt-[0.7em] !h-1.5 !w-1.5" />
                    {station}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
