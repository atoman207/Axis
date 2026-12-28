"use client";

import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/** Older ripples are dropped first if someone clicks rapidly. */
const MAX_RIPPLES = 6;
const RIPPLE_MS = 900;

/**
 * A tap leaves a small vermilion mark, like a seal, that spreads and fades; mouse clicks show nothing.
 * Plain DOM, no re-renders.
 */
export default function ClickRipples() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    // `click`, not pointerdown: on phones a scroll starts with a pointerdown, but never clicks.
    const onClick = (event: MouseEvent) => {
      // detail 0 = a keyboard "click" (Enter/Space), which has no position on screen
      if (event.detail === 0 || event.button !== 0 || prefersReducedMotion()) return;
      // touch only: on a mouse-and-keyboard device a click keeps the plain system behaviour
      if (hasFinePointer() && (event as PointerEvent).pointerType !== "touch") return;
      while (layer.childElementCount >= MAX_RIPPLES) layer.firstElementChild?.remove();

      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.appendChild(document.createElement("i"));
      layer.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), RIPPLE_MS);
    };

    // capture phase, so links that stop propagation still get their ripple
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return <div ref={layerRef} aria-hidden className="pointer-events-none fixed inset-0 z-[300] overflow-hidden" />;
}
