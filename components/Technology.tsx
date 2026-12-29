"use client";

import DevFlow from "@/components/DevFlow";
import Marquee from "@/components/motion/Marquee";
import OpenAIMark from "@/components/OpenAIMark";
import { useI18n } from "@/components/PreferencesProvider";
import SectionHeading from "@/components/SectionHeading";
import TechnologyVisuals from "@/components/TechnologyVisuals";
import { devicon, simpleIcon, type TechItem } from "@/lib/tech-icons";

const techStack: TechItem[] = [
  { name: "React", src: devicon("react/react-original.svg") },
  { name: "Next.js", src: simpleIcon("nextdotjs", "000000") },
  { name: "TypeScript", src: devicon("typescript/typescript-original.svg") },
  { name: "JavaScript", src: devicon("javascript/javascript-original.svg") },
  { name: "Vue.js", src: devicon("vuejs/vuejs-original.svg") },
  { name: "Python", src: devicon("python/python-original.svg") },
  { name: "FastAPI", src: devicon("fastapi/fastapi-original.svg") },
  { name: "Node.js", src: devicon("nodejs/nodejs-original.svg") },
  { name: "Laravel", src: devicon("laravel/laravel-original.svg") },
  { name: "PHP", src: devicon("php/php-original.svg") },
  { name: "Java", src: devicon("java/java-original.svg") },
  { name: "Go", src: devicon("go/go-original-wordmark.svg"), wide: true },
  { name: "AWS", src: devicon("amazonwebservices/amazonwebservices-original-wordmark.svg"), wide: true },
  { name: "Azure", src: devicon("azure/azure-original.svg") },
  { name: "GCP", src: devicon("googlecloud/googlecloud-original.svg") },
  { name: "Docker", src: devicon("docker/docker-original.svg") },
  { name: "Kubernetes", src: devicon("kubernetes/kubernetes-plain.svg") },
  { name: "Terraform", src: devicon("terraform/terraform-original.svg") },
  { name: "PostgreSQL", src: devicon("postgresql/postgresql-original.svg") },
  { name: "MySQL", src: devicon("mysql/mysql-original.svg") },
  { name: "MongoDB", src: devicon("mongodb/mongodb-original.svg") },
  { name: "Redis", src: devicon("redis/redis-original.svg") },
  { name: "Elasticsearch", src: simpleIcon("elasticsearch", "005571") },
  { name: "GraphQL", src: devicon("graphql/graphql-plain.svg") },
  { name: "Prisma", src: simpleIcon("prisma", "2D3748") },
  { name: "Supabase", src: simpleIcon("supabase", "3FCF8E") },
  { name: "Tailwind", src: devicon("tailwindcss/tailwindcss-original.svg") },
  { name: "Three.js", src: simpleIcon("threedotjs", "000000") },
  { name: "Flutter", src: devicon("flutter/flutter-original.svg") },
  { name: "Swift", src: devicon("swift/swift-original.svg") },
  { name: "OpenAI", isOpenAI: true },
  { name: "Claude", src: simpleIcon("anthropic", "D4A27F") },
  { name: "Gemini", src: simpleIcon("googlegemini", "8E75F0") },
  { name: "LangChain", src: simpleIcon("langchain", "1C3C3C") },
  { name: "GitHub", src: simpleIcon("github", "181717") },
  { name: "Vercel", src: simpleIcon("vercel", "000000") },
  { name: "Figma", src: devicon("figma/figma-original.svg") },
  { name: "Nginx", src: devicon("nginx/nginx-original.svg") },
];

/** The stack dealt into three rows, each running at its own pace. */
const ROWS = [
  { speed: -2.2, items: techStack.filter((_, i) => i % 3 === 0) },
  { speed: 1.7, items: techStack.filter((_, i) => i % 3 === 1) },
  { speed: -1.4, items: techStack.filter((_, i) => i % 3 === 2) },
];

function TechChip({ tech }: { tech: TechItem }) {
  return (
    <li className="mr-3 flex h-20 items-center gap-4 rounded-full bg-surface pr-9 pl-3 md:mr-4 md:h-24 md:pr-11 md:pl-4">
      {/* several marks are drawn in black, so they always sit on a light disc */}
      <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f1f2f3] md:h-16 md:w-16">
        {tech.isOpenAI ? (
          <OpenAIMark size={30} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tech.src} alt="" className={tech.wide ? "h-7 w-10 object-contain" : "h-8 w-8 object-contain"} draggable={false} />
        )}
      </span>
      <span className="text-lg font-medium text-sumi md:text-xl">{tech.name}</span>
    </li>
  );
}

export default function Technology() {
  const { t } = useI18n();
  const copy = t.technology;

  return (
    <section id="technology" className="section-padding relative overflow-hidden">
      <div className="wrap">
        <SectionHeading size="statement" eyebrow="Stack" title={copy.title} lead={copy.lead} className="mb-14 md:mb-20" />
      </div>

      <div className="space-y-3 md:space-y-4">
        {ROWS.map((row, i) => (
          <Marquee key={i} speed={row.speed}>
            <ul className="flex">
              {row.items.map((tech) => (
                <TechChip key={tech.name} tech={tech} />
              ))}
            </ul>
          </Marquee>
        ))}
      </div>

      <div className="wrap mt-[clamp(6rem,13vw,12rem)]">
        <SectionHeading eyebrow="Architecture" title={copy.architecture.title} lead={copy.architecture.lead} as="h3" className="mb-16 md:mb-24" />
        <TechnologyVisuals />
      </div>

      <div className="wrap mt-[clamp(6rem,13vw,12rem)]">
        <DevFlow />
      </div>
    </section>
  );
}
