import type { ReactNode } from "react";
import CharReveal from "@/components/motion/CharReveal";
import Reveal from "@/components/Reveal";
import SectionEyebrow from "@/components/SectionEyebrow";

type Props = {
  /** The English word for the section, shown in every language. */
  eyebrow: string;
  title: string | string[];
  lead?: ReactNode;
  /** Button beside the lead. */
  action?: ReactNode;
  /**
   * "word": the English word set very large, the title small beneath it.
   * "statement": the title itself carries the section, with the word as a small label.
   */
  size?: "word" | "statement";
  /** Heading level of the title. */
  as?: "h2" | "h3";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  size = "word",
  as: Title = "h2",
  className = "",
}: Props) {
  const lines = Array.isArray(title) ? title : [title];
  const aside = lead || action;

  return (
    <div className={`grid gap-x-10 gap-y-8 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className={aside ? "lg:col-span-8" : "lg:col-span-12"}>
        {size === "word" ? (
          <>
            <p className="font-en text-[clamp(3.25rem,10.4vw,8.75rem)] leading-[0.95] font-medium text-sumi">
              <CharReveal lines={[eyebrow]} step={0.04} />
            </p>
            <Title className="mt-4 flex items-center gap-3 text-lg leading-normal font-bold text-sumi md:mt-6 md:text-2xl">
              <span aria-hidden className="sun" />
              <CharReveal lines={lines} delay={0.25} />
            </Title>
          </>
        ) : (
          <>
            <SectionEyebrow className="mb-6 md:mb-8">{eyebrow}</SectionEyebrow>
            <Title className="text-[clamp(1.75rem,4.6vw,4rem)] leading-[1.35] font-bold text-sumi">
              <CharReveal lines={lines} delay={0.1} />
            </Title>
          </>
        )}
      </div>

      {aside && (
        <Reveal delay={0.2} className="lg:col-span-4 lg:pb-1">
          {lead && <p className="max-w-md text-[0.9375rem] leading-[1.95] text-ink-soft">{lead}</p>}
          {action && <div className={lead ? "mt-7" : ""}>{action}</div>}
        </Reveal>
      )}
    </div>
  );
}
