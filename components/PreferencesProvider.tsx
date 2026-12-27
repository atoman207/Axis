"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { dictionaries, type Dictionary } from "@/lib/i18n/dictionaries";
import {
  LANG_COOKIE,
  PREFERENCE_MAX_AGE,
  THEME_COOKIE,
  parseLang,
  parseTheme,
  type Lang,
  type Theme,
} from "@/lib/preferences/config";

type Point = { x: number; y: number };

type Preferences = {
  lang: Lang;
  theme: Theme;
  t: Dictionary;
  setLang: (lang: Lang) => void;
  /** `origin` is where the circular reveal starts (usually the toggle button). */
  setTheme: (theme: Theme, origin?: Point) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

const REVEAL_CLASS = "theme-reveal";
const PREF_EVENT = "axis-preferences";

function savePreference(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${PREFERENCE_MAX_AGE}; samesite=lax`;
  window.dispatchEvent(new Event(PREF_EVENT));
}

function readCookie(name: string) {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function subscribePreferences(onChange: () => void) {
  window.addEventListener(PREF_EVENT, onChange);
  return () => window.removeEventListener(PREF_EVENT, onChange);
}

type Props = {
  initialLang: Lang;
  initialTheme: Theme;
  children: React.ReactNode;
};

export default function PreferencesProvider({ initialLang, initialTheme, children }: Props) {
  // Server HTML stays on the defaults; cookies apply after hydration so the tree can stay static.
  const lang = useSyncExternalStore(
    subscribePreferences,
    () => parseLang(readCookie(LANG_COOKIE)),
    () => initialLang
  );
  const theme = useSyncExternalStore(
    subscribePreferences,
    () => parseTheme(readCookie(THEME_COOKIE)),
    () => initialTheme
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);

  const setLang = useCallback((next: Lang) => {
    savePreference(LANG_COOKIE, next);
    document.documentElement.lang = next;
  }, []);

  const setTheme = useCallback((next: Theme, origin?: Point) => {
    const root = document.documentElement;
    const apply = () => {
      savePreference(THEME_COOKIE, next);
      root.dataset.theme = next;
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || reducedMotion) {
      apply();
      return;
    }

    // Grow the new theme out of the toggle like a portal opening.
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--reveal-x", `${x}px`);
    root.style.setProperty("--reveal-y", `${y}px`);
    root.style.setProperty("--reveal-r", `${radius}px`);
    root.classList.add(REVEAL_CLASS);

    const transition = document.startViewTransition(() => flushSync(apply));
    transition.finished.finally(() => root.classList.remove(REVEAL_CLASS));
  }, []);

  const value = useMemo<Preferences>(
    () => ({ lang, theme, t: dictionaries[lang], setLang, setTheme }),
    [lang, theme, setLang, setTheme]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return value;
}

export function useI18n() {
  const { lang, t, setLang } = usePreferences();
  return { lang, t, setLang };
}

export function useTheme() {
  const { theme, setTheme } = usePreferences();
  return { theme, setTheme };
}
