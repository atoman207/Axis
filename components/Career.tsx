"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import SiteButton from "@/components/SiteButton";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { useMediaQuery } from "@/lib/use-media-query";

const positions = [
  { role: "Frontend Engineer", image: "/skillcard/skillcard-4.png" },
  { role: "Backend Engineer", image: "/skillcard/skillcard-5.png" },
  { role: "AI Engineer", image: "/skillcard/skillcard-3.png" },
  { role: "Cloud Engineer", image: "/skillcard/skillcard-2.png" },
  { role: "UI/UX Designer", image: "/skillcard/skillcard-1.png" },
] as const;

/** Degrees between neighbouring ribs of the fan. */
const SPREAD = { wide: 15, narrow: 9.5 };

/**
 * Open positions as an 扇子 (folding fan): the cards arrive as one closed stack and open
 * around a shared pivot below them. Picking a card draws it out of the fan.
 */
export default function Career() {
  const fanRef = useRef<HTMLDivElement>(null);
  const open = useInView(fanRef, { once: true, margin: "0px 0px -30% 0px" });
  const wide = useMediaQuery("(min-width: 768px)");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  const selected = positions.find((position) => position.role === selectedRole) ?? null;
  const spread = wide ? SPREAD.wide : SPREAD.narrow;
  const middle = (positions.length - 1) / 2;

  useEffect(() => {
    if (!selectedRole) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRole(null);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.querySelector("button")?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [selectedRole]);

  const closeModal = () => setSelectedRole(null);

  return (
    <section id="career" className="section-padding relative scroll-mt-20 overflow-hidden">
      <div className="wrap">
        <SectionHeading
          size="statement"
          eyebrow="Join us"
          title={t.career.lead}
          lead={t.career.hint}
          action={
            <SiteButton href="/contact" tone="primary">
              {t.career.apply}
            </SiteButton>
          }
        />
      </div>

      <Reveal y={90} className="mt-16 md:mt-24">
        <div ref={fanRef} className="relative mx-auto h-[21rem] w-full max-w-5xl sm:h-[25rem] md:h-[34rem]">
          {positions.map((position, i) => {
            const lifted = hovered === i || selectedRole === position.role;
            return (
              <motion.button
                key={position.role}
                type="button"
                aria-label={t.career.viewDetails(position.role)}
                onHoverStart={() => setHovered(i)}
                onHoverEnd={() => setHovered(null)}
                onClick={(event) => {
                  openerRef.current = event.currentTarget;
                  setSelectedRole(position.role);
                }}
                className="absolute top-10 left-1/2 -ml-[4.75rem] h-[15.8rem] w-[9.5rem] cursor-pointer overflow-hidden rounded-card bg-ai-950 md:top-16 md:-ml-[8.25rem] md:h-[27.5rem] md:w-[16.5rem]"
                // the pivot every rib turns on
                style={{ transformOrigin: "50% 145%" }}
                initial={{ rotate: 0 }}
                animate={{ rotate: open ? (i - middle) * spread : 0, y: lifted ? -30 : 0 }}
                transition={{
                  rotate: { duration: 1.6, ease: EASE_OUT, delay: 0.15 },
                  y: { duration: 0.6, ease: EASE_OUT },
                }}
              >
                <Image src={position.image} alt="" fill sizes="(min-width: 768px) 264px, 152px" className="object-cover" />
              </motion.button>
            );
          })}
        </div>
      </Reveal>

      {/* the drawn card */}
      <AnimatePresence>
        {selected && (
          <div key="career-card" data-lenis-prevent className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label={t.career.closeBackdrop}
              className="absolute inset-0 bg-[#111215]/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onClick={closeModal}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.role}
              className="relative flex flex-col items-center gap-5"
              style={{ transformPerspective: 1400 }}
              initial={{ rotateY: -95, y: 80 }}
              animate={{ rotateY: 0, y: 0, transition: { duration: 1, ease: EASE_OUT } }}
              exit={{ y: "110vh", transition: { duration: 0.6, ease: EASE_IN_OUT } }}
            >
              <div className="relative aspect-[971/1619] h-[min(74svh,42rem)] overflow-hidden rounded-panel bg-ai-950">
                <Image src={selected.image} alt={selected.role} fill sizes="420px" className="object-cover" priority />
              </div>
              <div ref={closeRef}>
                <SiteButton onClick={closeModal} tone="onDark" hideArrow>
                  Close
                </SiteButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
