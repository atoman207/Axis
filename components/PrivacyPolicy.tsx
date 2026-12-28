"use client";

import { useI18n } from "@/components/PreferencesProvider";

export default function PrivacyPolicy() {
  const { t } = useI18n();
  const policy = t.privacy;

  return (
    <section className="section-padding relative">
      <div className="wrap !max-w-5xl">
        <h2 className="text-[clamp(1.6rem,3.6vw,2.75rem)] leading-[1.4] font-bold text-sumi">
          {policy.policyTitle}
        </h2>

        <div className="mt-8 space-y-4 text-[0.9375rem] leading-[2] text-ink-soft md:text-base md:leading-[2]">
          {policy.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-16 md:mt-24">
          {policy.sections.map((section) => (
            <article key={section.title} className="grid gap-x-10 gap-y-5 border-t border-line-strong py-10 md:grid-cols-12 md:py-14">
              <h3 className="text-lg leading-[1.6] font-bold text-sumi md:col-span-4 md:text-xl md:leading-[1.6]">
                {section.title}
              </h3>

              <div className="space-y-4 text-[0.9375rem] leading-[1.95] text-ink-soft md:col-span-8">
                {"body" in section &&
                  section.body?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

                {"table" in section && section.table && (
                  <>
                    {/* Mobile: stacked rows (no horizontal scroll) */}
                    <dl className="space-y-3 sm:hidden">
                      {section.table.map((row) => (
                        <div
                          key={row.label}
                          className="rounded-card bg-surface px-5 py-4"
                        >
                          <dt className="text-sm font-bold text-sumi">
                            {row.label}
                          </dt>
                          <dd className="mt-1.5 break-words text-ink-soft">{row.value}</dd>
                        </div>
                      ))}
                    </dl>

                    {/* Tablet / desktop: table */}
                    <div className="hidden overflow-x-auto rounded-card bg-surface sm:block">
                      <table className="w-full text-left text-sm">
                        <tbody>
                          {section.table.map((row) => (
                            <tr key={row.label} className="border-b border-line last:border-b-0">
                              <th className="w-[34%] px-6 py-4 align-top font-bold text-sumi md:w-[38%]">
                                {row.label}
                              </th>
                              <td className="break-words px-6 py-4 text-ink-soft">{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {"numbered" in section && section.numbered && (
                  <ol className="list-decimal space-y-2 pl-5 marker:text-muted">
                    {section.numbered.map((item) => (
                      <li key={item} className="pl-1">
                        {item}
                      </li>
                    ))}
                  </ol>
                )}

                {"bullets" in section && section.bullets && (
                  <ul className="list-disc space-y-2 pl-5 marker:text-muted">
                    {section.bullets.map((item) => (
                      <li key={item} className="pl-1">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {"subsections" in section &&
                  section.subsections?.map((sub) => (
                    <div key={sub.heading} className="space-y-3">
                      <p className="font-bold text-sumi">{sub.heading}</p>
                      {"body" in sub &&
                        sub.body?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                      {"bullets" in sub && sub.bullets && (
                        <ul className="list-disc space-y-2 pl-5 marker:text-muted">
                          {sub.bullets.map((item) => (
                            <li key={item} className="pl-1">
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                      {"numbered" in sub && sub.numbered && (
                        <ol className="list-decimal space-y-2 pl-5 marker:text-muted">
                          {sub.numbered.map((item) => (
                            <li key={item} className="pl-1">
                              {item}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}

                {"after" in section &&
                  section.after?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

                {"links" in section &&
                  section.links?.map((link) => (
                    <p key={link.href} className="break-all">
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent underline underline-offset-2 hover:text-accent-strong"
                      >
                        {link.label}
                      </a>
                    </p>
                  ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
