"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useI18n } from "@/components/PreferencesProvider";
import { EASE_OUT } from "@/lib/motion";

const quickReplies = [
  { key: "service", href: "/service" },
  { key: "works", href: "/works" },
  { key: "contact", href: "/contact" },
] as const;

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;

    const handlePointerOutside = (event: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerOutside);
    return () => document.removeEventListener("pointerdown", handlePointerOutside);
  }, [open]);

  return (
    <div ref={panelRef} className="fixed bottom-3 left-3 z-40 md:bottom-5 md:left-5">
      <AnimatePresence>
        {open && (
          <motion.div
            // grows out of the button in the corner
            initial={{ clipPath: "circle(0% at 1.75rem 100%)" }}
            animate={{ clipPath: "circle(150% at 1.75rem 100%)" }}
            exit={{ clipPath: "circle(0% at 1.75rem 100%)" }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="mb-3 w-[min(90vw,340px)] overflow-hidden rounded-card bg-popover"
          >
            <div className="bg-shu-600 px-5 py-5 text-white">
              <p className="text-base font-bold">{t.chatbot.title}</p>
              <p className="mt-1 text-[0.8125rem] text-white/85">
                {t.chatbot.subtitle}
              </p>
            </div>

            <div className="space-y-4 p-5">
              <div className="text-sm leading-[1.9] text-ink-soft">
                {t.chatbot.greeting[0]}
                <br />
                {t.chatbot.greeting[1]}
              </div>

              <div className="flex flex-wrap gap-2">
                {quickReplies.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-full bg-sunken px-4 py-2 text-[0.8125rem] font-bold text-sumi transition-colors duration-300 hover:bg-sumi hover:text-background"
                  >
                    {t.chatbot.quick[item.key]}
                  </Link>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? t.chatbot.close : t.chatbot.open}
        aria-expanded={open}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-shu-600 text-white transition-transform duration-500 ease-out-expo hover:scale-110"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M8 10h.01M12 10h.01M16 10h.01M7.5 17l-4.5 1.5 1.5-3.5A7.5 7.5 0 1112 19.5" />
          </svg>
        )}
      </button>
    </div>
  );
}
