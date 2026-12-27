import { useCallback, useSyncExternalStore } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

/**
 * Live `matchMedia` result. The server (and the first hydration pass) sees
 * `serverValue`, then the real value takes over without a hydration mismatch.
 */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

/**
 * Hydration-safe reduced-motion flag. Framer's `useReducedMotion()` can read the
 * OS setting on the first client render and diverge from the server HTML.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY, false);
}
