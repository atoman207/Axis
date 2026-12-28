/** One motion language for the whole site: the same curves and timings everywhere. */

/** Arrives fast, then settles for a long time — the default for reveals and entrances. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Slow–fast–slow, for curtains and frames that open and close. */
export const EASE_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

/** CSS forms, for the Web Animations API and inline styles. */
export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_IN_OUT_CSS = "cubic-bezier(0.76, 0, 0.24, 1)";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Browser-only check; false on the server. */
export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** True for a real mouse or trackpad — touch screens skip hover-driven effects. */
export function hasFinePointer() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
