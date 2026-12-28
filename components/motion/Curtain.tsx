"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { EASE_IN_OUT_CSS, prefersReducedMotion } from "@/lib/motion";
import { holdScroll } from "@/lib/smooth-scroll";

/** Cloth panels of the noren, left to right. */
const PANELS = [0, 1, 2, 3, 4];
const PANEL_MS = 520;
const STAGGER_MS = 45;
/** Open again if a navigation never lands (blocked, offline…). */
const STALL_MS = 10_000;

/** The address a click leads to, if it is a plain click on a link to another page of this site. */
function pageLinkTarget(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return null;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return null;

  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Page change as a noren: five ink-coloured panels drop over the old page, and lift once
 * the new one is ready. Browser back/forward and reduced motion change pages at once.
 */
export default function Curtain() {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const closedRef = useRef<Promise<unknown> | null>(null);
  const stallRef = useRef<number | undefined>(undefined);
  const firstRef = useRef(true);
  const openRef = useRef<() => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-panel]"));

    /** Slide every panel between two positions, left to right. */
    const slide = (from: string, to: string) =>
      Promise.all(
        panels.map((panel, i) => {
          panel.getAnimations().forEach((animation) => animation.cancel());
          return panel.animate([{ transform: from }, { transform: to }], {
            duration: PANEL_MS,
            delay: i * STAGGER_MS,
            easing: EASE_IN_OUT_CSS,
            fill: "both",
          }).finished;
        })
      );

    openRef.current = () => {
      const closed = closedRef.current;
      if (!closed) return;
      window.clearTimeout(stallRef.current);
      closedRef.current = null;
      closed
        .then(() => {
          root.dataset.state = "opening";
          holdScroll(false);
          return slide("translateY(0%)", "translateY(-101%)");
        })
        .then(() => {
          // a new navigation may have started closing it again in the meantime
          if (closedRef.current) return;
          root.dataset.state = "open";
          panels.forEach((panel) => panel.getAnimations().forEach((animation) => animation.cancel()));
        })
        .catch(() => {});
    };

    const onClick = (event: MouseEvent) => {
      const target = pageLinkTarget(event);
      if (!target || prefersReducedMotion()) return;
      // Next's <Link> sees the prevented click and leaves the navigation to us.
      event.preventDefault();
      if (closedRef.current) return;

      router.prefetch(target);
      root.dataset.state = "closing";
      holdScroll(true);
      closedRef.current = slide("translateY(101%)", "translateY(0%)");
      closedRef.current.then(() => router.push(target)).catch(() => {});
      stallRef.current = window.setTimeout(() => openRef.current(), STALL_MS);
    };

    // Capture phase on window: this must run before React handles the click.
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(stallRef.current);
    };
  }, [router]);

  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    openRef.current();
  }, [pathname]);

  return (
    <div ref={rootRef} aria-hidden data-state="open" className="curtain">
      {PANELS.map((i) => (
        <span key={i} data-panel className="curtain-panel" />
      ))}
      <span className="curtain-sun" />
    </div>
  );
}
