"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CharReveal from "@/components/motion/CharReveal";
import LuckyCoinLink from "@/components/LuckyCoinLink";
import PreferenceControls from "@/components/PreferenceControls";
import { useI18n } from "@/components/PreferencesProvider";
import SiteButton from "@/components/SiteButton";
import SiteLogo from "@/components/SiteLogo";
import WhatsAppLink from "@/components/WhatsAppLink";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { NAV_ITEMS } from "@/lib/navigation";

// Contact is the button on the right, not a text link.
const textLinks = NAV_ITEMS.filter((item) => item.key !== "contact");

/** "SERVICE" → "Service" */
const sentenceCase = (label: string) => label.charAt(0) + label.slice(1).toLowerCase();

export default function Header() {
  const pathname = usePathname();
  // remembered as the page it was opened on, so moving to another page closes it
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;
  const { lang, t } = useI18n();
  const showJa = lang === "ja";

  // The bar steps aside while reading on, and returns as soon as the page is scrolled back.
  const { scrollY } = useScroll();
  const [away, setAway] = useState(false);
  const turnRef = useRef(0);
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    const down = y > previous;
    if (down !== away) {
      // ignore the small back-and-forth of a trackpad
      if (Math.abs(y - turnRef.current) > 24) setAway(down && y > 320);
    } else {
      turnRef.current = y;
    }
  });

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpenOn(null);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // Going to another page, the menu stays until the curtain has covered it.
  const closeIfHere = (href: string) => {
    if (pathname === href) setMenuOpenOn(null);
  };

  return (
    <>
      <motion.header
        initial={{ y: "-130%" }}
        animate={{ y: away && !menuOpen ? "-130%" : "0%" }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        onFocus={() => setAway(false)}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-6 md:px-5 md:pt-9"
      >
        <div
          data-theme={menuOpen ? "space" : undefined}
          className={`pointer-events-auto mx-3 max-[379px]:mx-1.5 flex h-14 items-center justify-between rounded-full pr-1.5 pl-2 transition-colors duration-500 md:mx-4 md:h-16 md:pr-2.5 ${
            menuOpen ? "bg-transparent" : "bg-chrome backdrop-blur-xl"
          }`}
        >
          <Link href="/" aria-label={t.header.home} className="flex flex-shrink-0 items-center rounded-full">
            {/* narrow phones: make room for the icons on the right */}
            <SiteLogo eager nameClassName="max-[379px]:text-[0.8125rem] max-[339px]:hidden" />
          </Link>

          <nav className={`ml-auto hidden items-center xl:flex ${showJa ? "gap-8" : "gap-6 min-[1400px]:gap-8"}`}>
            {textLinks.map((item) => {
              const label = showJa ? t.nav[item.key] : sentenceCase(item.label);
              const active = isActive(item.href);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="relative py-2 text-sm font-medium text-sumi"
                >
                  <span className="nav-roll">
                    <span>{label}</span>
                    <span aria-hidden className="text-accent">{label}</span>
                  </span>
                  {active && (
                    <motion.span
                      layoutId="nav-sun"
                      aria-hidden
                      className="sun absolute -bottom-0.5 left-1/2 -ml-[3px] !h-1.5 !w-1.5"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className={`ml-auto flex items-center gap-1.5 ${showJa ? "xl:ml-8" : "xl:ml-4"}`}>
            <LuckyCoinLink />

            {/* icon alone on phones; the number is in the menu there */}
            {lang === "en" && <WhatsAppLink className="p-2 text-sm" numberClassName="hidden md:inline" />}

            <PreferenceControls className="hidden min-[520px]:flex" />

            <div className="ml-1 hidden xl:block">
              <SiteButton href="/contact" size="sm" tone="primary">
                {t.header.contact}
              </SiteButton>
            </div>

            <button
              className="relative ml-1 flex h-11 w-11 items-center justify-center rounded-full bg-sumi text-background xl:hidden"
              onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
              aria-label={t.header.menu}
              aria-expanded={menuOpen}
            >
              <span className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-out-expo ${menuOpen ? "rotate-45" : "-translate-y-[3.5px]"}`} />
              <span className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-out-expo ${menuOpen ? "-rotate-45" : "translate-y-[3.5px]"}`} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            data-theme="space"
            data-lenis-prevent
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.8, ease: EASE_IN_OUT }}
            className="fixed inset-0 z-40 flex flex-col justify-between gap-10 overflow-y-auto bg-[#111215] px-6 pt-28 pb-24 xl:hidden"
          >
            <nav>
              <ul className="space-y-1">
                {textLinks.map((item, i) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      onClick={() => closeIfHere(item.href)}
                      className="flex items-center gap-4 py-1.5 text-[clamp(1.9rem,9vw,3rem)] leading-tight font-bold text-white"
                    >
                      <CharReveal
                        lines={[showJa ? t.nav[item.key] : sentenceCase(item.label)]}
                        trigger="mount"
                        delay={0.3 + i * 0.07}
                      />
                      {isActive(item.href) && <span aria-hidden className="sun !h-2.5 !w-2.5" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.75, ease: EASE_OUT }}
              className="flex flex-col items-start gap-6"
            >
              <SiteButton href="/contact" tone="primary" onClick={() => closeIfHere("/contact")}>
                {t.header.contact}
              </SiteButton>
              {lang === "en" && <WhatsAppLink className="text-base md:hidden" />}
              <PreferenceControls className="min-[520px]:hidden" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
