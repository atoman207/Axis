"use client";

import Image from "next/image";
import Shutter, { ParallaxImage } from "@/components/motion/Shutter";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { TEAM_GROUP_PHOTO, TEAM_MEMBERS } from "@/lib/team";

/** The three members as portraits, with the team photo above them once there is one. */
export default function Team() {
  const { t } = useI18n();

  return (
    <section id="team" className="section-padding relative scroll-mt-20 rounded-panel bg-band">
      <div className="wrap">
        <SectionHeading eyebrow="Team" title={t.team.title} lead={t.team.lead} className="mb-14 md:mb-20" />

        {TEAM_GROUP_PHOTO && (
          <Shutter className="relative mb-14 aspect-[16/9] [--shutter-radius:var(--radius-panel)] md:mb-20">
            <ParallaxImage src={TEAM_GROUP_PHOTO} alt={t.team.groupPhotoAlt} sizes="100vw" />
          </Shutter>
        )}

        {/* the row steps down from left to right */}
        <ul className="grid gap-14 md:grid-cols-3 md:gap-6 lg:gap-8">
          {TEAM_MEMBERS.map((member, i) => {
            const text = t.team.members[member.id];
            return (
              <li key={member.id} className={["", "md:mt-16", "md:mt-32"][i]}>
                <Shutter delay={i * 0.14} className="group relative aspect-square bg-ai-950 [--shutter-radius:var(--radius-panel)]">
                  {member.photo ? (
                    <Image
                      src={member.photo}
                      alt={`${member.name} — ${text.role}`}
                      fill
                      sizes="(min-width: 768px) 440px, 100vw"
                      className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105"
                    />
                  ) : (
                    // until a photo is supplied: the member's initial on ink
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center text-8xl font-bold text-white">
                      {member.name.charAt(0)}
                    </span>
                  )}
                </Shutter>

                <Reveal delay={0.15 + i * 0.1} className="mt-7">
                  <p className="flex items-center gap-2.5 text-sm font-medium text-ink-soft">
                    <span aria-hidden className="sun" />
                    {text.role}
                  </p>
                  <h3 className="mt-2 text-[1.75rem] leading-snug font-bold text-sumi md:text-[2rem]">{member.name}</h3>
                  <p className="mt-4 text-[0.9375rem] leading-[1.95] text-ink-soft">{text.body}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {text.areas.map((area) => (
                      <li key={area} className="rounded-full bg-surface px-3.5 py-1.5 text-[0.8125rem] font-medium text-sumi">
                        {area}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
