"use client";

import { AnimatePresence, motion, useScroll } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/PreferencesProvider";
import { EASE_OUT } from "@/lib/motion";
import { scrollToTop } from "@/lib/smooth-scroll";

/** Back to the top; the ring around the arrow shows how much of the page has been read. */
export default function ScrollToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const { t } = useI18n();

  useEffect(() => {
    const hero = document.querySelector("[data-hero-section]");
    if (!hero) {
      const handleScroll = () => setVisible(window.scrollY > 400);
      const frame = window.requestAnimationFrame(handleScroll);
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => {
        window.cancelAnimationFrame(frame);
        window.removeEventListener("scroll", handleScroll);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          onClick={() => scrollToTop()}
          aria-label={t.scrollTop}
          className="group fixed right-3 bottom-3 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-popover text-sumi shadow-[0_8px_30px_-12px_rgba(17,18,21,0.35)] md:right-5 md:bottom-5"
        >
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="2" aria-hidden>
            <circle cx="28" cy="28" r="26" className="stroke-line" />
            <motion.circle cx="28" cy="28" r="26" className="stroke-shu-600 space:stroke-white" style={{ pathLength: scrollYProgress }} />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 20V5M6 11l6-6 6 6" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
