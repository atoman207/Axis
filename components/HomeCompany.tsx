"use client";

import CompanyTable from "@/components/CompanyTable";
import MapEmbed from "@/components/MapEmbed";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";

/** Company facts beside the map, as on the foot of most small-company home pages. */
export default function HomeCompany() {
  const { t } = useI18n();
  const copy = t.home.company;

  return (
    <section className="section-padding relative !pt-0">
      <div className="wrap">
        <SectionHeading eyebrow="Company" title={copy.title} className="mb-14 md:mb-20" />

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <CompanyTable />
            <SiteButton href="/about" className="mt-10">
              {copy.link}
            </SiteButton>
          </div>

          <Reveal delay={0.1}>
            <MapEmbed className="h-[340px] lg:h-full lg:min-h-[420px]" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
