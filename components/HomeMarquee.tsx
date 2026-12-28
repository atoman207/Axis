"use client";

import Marquee from "@/components/motion/Marquee";
import { services } from "@/components/Services";

/** The service lines in large type, leaning into the scroll. Decorative — they are listed again right below. */
export default function HomeMarquee() {
  return (
    <div aria-hidden className="overflow-hidden select-none">
      <Marquee speed={-1.7} skew className="py-4">
        {services.map((service) => (
          <span key={service.id} className="font-en flex items-center text-[clamp(3.25rem,9.5vw,8.5rem)] leading-[1.1] font-medium text-sumi">
            {service.title}
            <span className="sun mx-[0.4em] !h-[0.16em] !w-[0.16em]" />
          </span>
        ))}
      </Marquee>
    </div>
  );
}
