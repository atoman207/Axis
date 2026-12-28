import type Lenis from "lenis";

/** The page's smooth scroller, while one is running (mouse and trackpad only). */
let current: Lenis | null = null;

export function setSmoothScroll(lenis: Lenis | null) {
  current = lenis;
}

/** Freeze or release wheel scrolling, e.g. while the page curtain is closed. */
export function holdScroll(held: boolean) {
  if (held) current?.stop();
  else current?.start();
}

export function scrollToTop({ immediate = false } = {}) {
  if (current) current.scrollTo(0, { immediate, force: true, duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: immediate ? "instant" : "smooth" });
}
