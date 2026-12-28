"use client";

import CompanyTable from "@/components/CompanyTable";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";

export default function CompanyInfo() {
  const { t } = useI18n();

  return (
    <section id="company" className="section-padding relative scroll-mt-20">
      <div className="wrap grid gap-14 lg:grid-cols-12">
        <SectionHeading size="statement" eyebrow="Company" title={t.company.title} className="self-start lg:sticky lg:top-32 lg:col-span-4" />
        <div className="lg:col-span-8">
          <CompanyTable />
        </div>
      </div>
    </section>
  );
}
