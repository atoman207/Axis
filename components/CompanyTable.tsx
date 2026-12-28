"use client";

import Rule from "@/components/motion/Rule";
import { useI18n } from "@/components/PreferencesProvider";

/** The company facts as a definition list, ruled line by line. */
export default function CompanyTable() {
  const { t } = useI18n();

  return (
    <dl>
      {t.company.rows.map((row, i) => (
        <div key={row.label} className="relative flex flex-col gap-1.5 py-5 sm:flex-row sm:gap-8 md:py-6">
          <Rule delay={i * 0.06} />
          <dt className="w-36 flex-shrink-0 text-[0.9375rem] font-bold text-sumi">{row.label}</dt>
          <dd className="text-[0.9375rem] leading-[1.85] text-ink-soft">
            {row.href ? (
              <a
                href={row.href}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-accent underline underline-offset-4 hover:text-accent-strong"
              >
                {row.value}
              </a>
            ) : (
              row.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
