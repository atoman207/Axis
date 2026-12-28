"use client";

import Image from "next/image";
import { useState } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import OpenAIMark from "@/components/OpenAIMark";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { DiscArrow } from "@/components/SiteButton";
import { devicon, simpleIcon, type TechItem } from "@/lib/tech-icons";
import ServiceModal, { type ServiceDetail } from "./ServiceModal";

type StackIcon = TechItem;

export type ServiceId = "ai" | "web" | "cloud" | "mobile" | "design" | "consulting";

/** Everything about a service that doesn't change with the language. */
type ServiceStyle = {
  id: ServiceId;
  title: string;
  stacks: StackIcon[];
  /** Card photo; the numbered assets follow the order of this list. */
  bgSrc: string;
};

export const services: ServiceStyle[] = [
  {
    id: "ai",
    title: "AI Development",
    bgSrc: "/sites/bg/service-card-1.png",
    stacks: [
      { name: "OpenAI", isOpenAI: true },
      { name: "Claude", src: simpleIcon("anthropic", "D4A27F") },
      { name: "Gemini", src: simpleIcon("googlegemini", "8E75F0") },
      { name: "LangChain", src: simpleIcon("langchain") },
      { name: "Hugging Face", src: simpleIcon("huggingface", "FFD21E") },
      { name: "Python", src: devicon("python/python-original.svg") },
    ],
  },
  {
    id: "web",
    title: "Web Development",
    bgSrc: "/sites/bg/service-card-2.png",
    stacks: [
      { name: "React", src: devicon("react/react-original.svg") },
      { name: "Next.js", src: simpleIcon("nextdotjs", "000000") },
      { name: "Vue", src: devicon("vuejs/vuejs-original.svg") },
      { name: "Nuxt", src: devicon("nuxtjs/nuxtjs-original.svg") },
      { name: "Laravel", src: devicon("laravel/laravel-original.svg") },
      { name: "Node.js", src: devicon("nodejs/nodejs-original.svg") },
    ],
  },
  {
    id: "cloud",
    title: "Cloud",
    bgSrc: "/sites/bg/service-card-3.png",
    stacks: [
      { name: "AWS", src: devicon("amazonwebservices/amazonwebservices-original-wordmark.svg"), wide: true },
      { name: "Azure", src: devicon("azure/azure-original.svg") },
      { name: "Docker", src: devicon("docker/docker-original.svg") },
      { name: "Terraform", src: devicon("terraform/terraform-original.svg") },
      { name: "Kubernetes", src: devicon("kubernetes/kubernetes-plain.svg") },
      { name: "GitHub Actions", src: simpleIcon("githubactions", "2088FF") },
    ],
  },
  {
    id: "mobile",
    title: "Mobile",
    bgSrc: "/sites/bg/service-card-4.png",
    stacks: [
      { name: "Flutter", src: devicon("flutter/flutter-original.svg") },
      { name: "React Native", src: devicon("react/react-original.svg") },
      { name: "Expo", src: simpleIcon("expo", "000020") },
      { name: "iOS", src: devicon("apple/apple-original.svg") },
      { name: "Android", src: devicon("android/android-original.svg") },
    ],
  },
  {
    id: "design",
    title: "UI/UX Design",
    bgSrc: "/sites/bg/service-card-5.png",
    stacks: [
      { name: "Figma", src: devicon("figma/figma-original.svg") },
      { name: "Storybook", src: simpleIcon("storybook", "FF4785") },
      { name: "Adobe XD", src: devicon("xd/xd-plain.svg") },
      { name: "Sketch", src: devicon("sketch/sketch-original.svg") },
      { name: "Illustrator", src: devicon("illustrator/illustrator-plain.svg") },
    ],
  },
  {
    id: "consulting",
    title: "Consulting",
    bgSrc: "/sites/bg/service-card-6.png",
    stacks: [
      { name: "GitHub", src: simpleIcon("github", "181717") },
      { name: "Notion", src: simpleIcon("notion", "000000") },
      { name: "Jira", src: simpleIcon("jira", "0052CC") },
      { name: "Miro", src: simpleIcon("miro", "050038") },
      { name: "Slack", src: devicon("slack/slack-original.svg") },
    ],
  },
];

export default function Services() {
  const [selectedId, setSelectedId] = useState<ServiceId | null>(null);
  const { t } = useI18n();

  // Keyed by id (not a copy of the text) so an open panel follows a language switch.
  const selectedStyle = services.find((s) => s.id === selectedId);
  const selected: ServiceDetail | null = selectedStyle
    ? { title: selectedStyle.title, image: selectedStyle.bgSrc, ...t.services.items[selectedStyle.id] }
    : null;

  return (
    <section id="service" className="section-padding relative">
      <div className="wrap">
        <SectionHeading size="statement" eyebrow="Service" title="What We Do" lead={t.services.hint} className="mb-14 md:mb-20" />

        <ul className="grid gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {services.map((service, i) => {
            const text = t.services.items[service.id];
            return (
              <li key={service.id}>
                <Reveal delay={(i % 3) * 0.08} y={72} className="h-full">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setSelectedId(service.id)}
                    className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-panel bg-surface text-left"
                  >
                    <span className="relative block aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={service.bgSrc}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 440px, (min-width: 768px) 50vw, 100vw"
                        className="object-cover object-right transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110"
                      />
                    </span>

                    <span className="flex flex-1 flex-col p-6 md:p-8">
                      <span className="font-en text-[1.75rem] leading-tight font-medium text-sumi md:text-[2rem]">{service.title}</span>
                      {text.subtitle && <span className="mt-1.5 text-[0.9375rem] font-bold text-sumi">{text.subtitle}</span>}
                      <span className="mt-4 mb-7 block text-sm leading-[1.9] text-ink-soft">{text.description}</span>

                      <span className="mt-auto flex items-end justify-between gap-4">
                        <span className="flex flex-wrap gap-1.5">
                          {service.stacks.map((stack) => (
                            <span
                              key={stack.name}
                              title={stack.name}
                              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f2f3]"
                            >
                              {stack.isOpenAI ? (
                                <OpenAIMark />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={stack.src}
                                  alt={stack.name}
                                  className={stack.wide ? "h-4 w-6 object-contain" : "h-[18px] w-[18px] object-contain"}
                                  draggable={false}
                                />
                              )}
                            </span>
                          ))}
                        </span>
                        <DiscArrow />
                      </span>
                      <span className="sr-only">{t.services.more}</span>
                    </span>
                  </button>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>

      <ServiceModal service={selected} onClose={() => setSelectedId(null)} />
    </section>
  );
}
