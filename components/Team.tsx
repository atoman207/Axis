"use client";

import Image from "next/image";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { TEAM_GROUP_PHOTO, TEAM_MEMBERS } from "@/lib/team";

/** The three members as photo cards, with the team photo above them once there is one. */
export default function Team() {
  const { t } = useI18n();

  return (
    <section id="team" className="section-padding relative scroll-mt-20 bg-band">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading eyebrow="Team" title={t.team.title} lead={t.team.lead} className="mb-12" />

        {TEAM_GROUP_PHOTO && (
          <Reveal className="relative mb-10 aspect-[16/9] overflow-hidden rounded-3xl border border-line bg-ai-950 md:mb-14">
            <Image
              src={TEAM_GROUP_PHOTO}
              alt={t.team.groupPhotoAlt}
              fill
              sizes="(min-width: 1152px) 1104px, 100vw"
              className="object-cover"
            />
          </Reveal>
        )}

        <ul className="grid gap-6 md:grid-cols-3">
          {TEAM_MEMBERS.map((member, i) => {
            const text = t.team.members[member.id];
            return (
              <li key={member.id}>
                <Reveal delay={0.08 * i} className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
                  <div className="relative aspect-square overflow-hidden bg-ai-950">
                    {member.photo ? (
                      <Image
                        src={member.photo}
                        alt={`${member.name} — ${text.role}`}
                        fill
                        sizes="(min-width: 768px) 360px, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      // until a photo is supplied: the member's initial on navy
                      <div aria-hidden className="grid-bg-dark absolute inset-0 flex items-center justify-center">
                        <span className="font-serif text-7xl font-semibold text-white/85">{member.name.charAt(0)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <p className="font-en text-[11px] font-medium tracking-[0.3em] text-accent uppercase">{member.label}</p>
                    <h3 className="mt-2 text-2xl font-bold text-sumi">{member.name}</h3>
                    <p className="mt-1 text-sm text-muted">{text.role}</p>
                    <p className="mt-5 text-sm leading-loose text-ink-soft">{text.body}</p>
                    <ul className="mt-auto flex flex-wrap gap-2 pt-6">
                      {text.areas.map((area) => (
                        <li key={area} className="rounded-full border border-shu-100 bg-shu-50 px-3 py-1.5 text-xs text-accent-strong">
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
