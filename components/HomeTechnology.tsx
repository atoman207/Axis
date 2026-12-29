"use client";

import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";
import TechnologyVisuals from "@/components/TechnologyVisuals";

/** The architecture artwork in brief; the full stack and development flow live on /technology. */
export default function HomeTechnology() {
  const { t } = useI18n();
  const copy = t.home.technology;

  return (
    <section className="section-padding relative overflow-hidden">
      <div className="wrap">
        <SectionHeading
          eyebrow="Technology"
          title={copy.title}
          lead={copy.lead}
          action={<SiteButton href="/technology">{copy.link}</SiteButton>}
          className="mb-16 md:mb-24"
        />
        <TechnologyVisuals />
      </div>
    </section>
  );
}
