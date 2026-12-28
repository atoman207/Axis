"use client";

import { useEffect, useId, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import CharReveal from "@/components/motion/CharReveal";
import { useI18n } from "@/components/PreferencesProvider";
import SiteButton from "@/components/SiteButton";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";

export type ServiceDetail = {
  title: string;
  /** Japanese name shown above the English title; empty in English. */
  subtitle: string;
  overview: string;
  steps: string[];
  features: string[];
  image: string;
};

interface Props {
  service: ServiceDetail | null;
  onClose: () => void;
}

export default function ServiceModal({ service, onClose }: Props) {
  const { t } = useI18n();
  const labels = t.services.modal;
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = service !== null;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Move focus into the dialog, and hand it back to the card that opened it.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <AnimatePresence>
      {service && (
        <div key="service-panel" data-lenis-prevent className="fixed inset-0 z-[200] flex justify-end">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 bg-[#111215]/55"
            onClick={onClose}
          />

          {/* slides in from the right edge */}
          <motion.div
            initial={{ x: "104%" }}
            animate={{ x: "0%" }}
            exit={{ x: "104%" }}
            transition={{ duration: 0.75, ease: EASE_IN_OUT }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative m-2 flex w-full max-w-2xl flex-col overflow-hidden rounded-panel bg-popover md:m-4"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              className="absolute top-4 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-sumi text-background transition-transform duration-500 ease-out-expo hover:rotate-90"
              aria-label={labels.close}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden>
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="overflow-y-auto overscroll-contain">
              <div className="relative aspect-[16/8]">
                <Image src={service.image} alt="" fill sizes="(min-width: 768px) 672px, 100vw" className="object-cover object-right" />
              </div>

              <div className="p-6 md:p-10">
                <h2 id={titleId} className="font-en text-4xl leading-tight font-medium text-sumi md:text-5xl">
                  <CharReveal lines={[service.title]} trigger="mount" delay={0.4} />
                </h2>
                {service.subtitle && <p className="mt-2 text-lg font-bold text-sumi">{service.subtitle}</p>}
                <p className="mt-6 text-[0.9375rem] leading-[1.95] text-ink-soft md:text-base md:leading-[1.95]">{service.overview}</p>

                <h3 className="mt-10 text-lg font-bold text-sumi">{labels.process}</h3>
                <ol className="mt-3">
                  {service.steps.map((step, i) => (
                    <motion.li
                      key={step}
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.45 + i * 0.06, ease: EASE_OUT }}
                      className="flex items-baseline gap-5 border-t border-line py-3.5 text-[0.9375rem] text-ink-soft"
                    >
                      <span className="w-4 shrink-0 font-medium text-accent tabular-nums">{i + 1}</span>
                      {step}
                    </motion.li>
                  ))}
                </ol>

                <h3 className="mt-10 text-lg font-bold text-sumi">{labels.scope}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="rounded-full bg-sunken px-4 py-2 text-[0.8125rem] font-medium text-sumi">
                      {feature}
                    </li>
                  ))}
                </ul>

                <SiteButton href="/contact" tone="primary" onClick={onClose} className="mt-10">
                  {labels.cta}
                </SiteButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
