"use client";

import { useEffect } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import { setSmoothScroll } from "@/lib/smooth-scroll";

/**
 * Gives wheel scrolling a little weight. Loaded after hydration, for mouse and trackpad
 * only: touch screens already have their own inertia, and reduced motion keeps the
 * browser's plain scrolling. Overlays opt out with `data-lenis-prevent`.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return;

    let cancelled = false;
    let stop = () => {};

    import("lenis")
      .then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
        setSmoothScroll(lenis);
        // Back/forward: drop any glide still running, or it would carry this page's position
        // over the one the browser is about to restore.
        const settle = () => {
          lenis.stop();
          lenis.start();
        };
        window.addEventListener("popstate", settle, true);
        stop = () => {
          window.removeEventListener("popstate", settle, true);
          setSmoothScroll(null);
          lenis.destroy();
        };
      })
      .catch(() => {
        // Without it the page simply scrolls natively.
      });

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return null;
}
