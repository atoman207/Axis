"use client";

import InkText from "@/components/motion/InkText";
import RollNumber from "@/components/motion/RollNumber";
import Rule from "@/components/motion/Rule";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";

type Props = {
  /** Figures counted from the published work list and service menu. */
  stats: { works: number; categories: number; services: number };
};

export default function HomeAbout({ stats }: Props) {
  const { t } = useI18n();
  const about = t.home.about;
  const labels = t.home.stats;

  const figures = [
    { value: stats.works, unit: labels.worksUnit, label: labels.works },
    { value: stats.categories, unit: labels.categoriesUnit, label: labels.categories },
    { value: stats.services, unit: labels.servicesUnit, label: labels.services },
  ];

  return (
    <section className="section-padding relative">
      <div className="wrap">
        <SectionHeading size="statement" eyebrow="About" title={about.heading} />

        <div className="mt-12 grid gap-10 md:mt-20 lg:grid-cols-12">
          <div className="space-y-6 text-lg leading-[2] font-medium text-sumi md:text-2xl md:leading-[2] lg:col-span-8 lg:col-start-5">
            {about.body.map((paragraph) => (
              <InkText key={paragraph} text={paragraph} />
            ))}
            <Reveal className="pt-4">
              <SiteButton href="/about">{about.link}</SiteButton>
            </Reveal>
          </div>
        </div>

        <dl className="mt-20 grid gap-x-8 md:mt-32 md:grid-cols-3">
          {figures.map((figure, i) => (
            <div key={figure.label} className="relative flex items-end justify-between gap-4 pt-6 pb-8 md:block md:pt-7 md:pb-0">
              <Rule delay={i * 0.12} />
              <dt className="text-sm font-medium text-ink-soft md:text-base">{figure.label}</dt>
              <dd className="font-en flex items-baseline text-[clamp(4rem,11vw,10rem)] leading-none font-medium text-sumi md:mt-8">
                <RollNumber value={figure.value} />
                {figure.unit && <span className="ml-2 text-base font-bold tracking-normal md:text-xl">{figure.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
