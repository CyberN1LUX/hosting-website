import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PALETTES, type PaletteName } from "@/lib/bubbles";

export type Theme = "dark" | "light";

interface ThemeValue {
  theme: Theme;
  palette: PaletteName;
  /** Bubble colours of the active palette. */
  colors: readonly string[];
  /** The visitor prefers reduced motion. */
  reduced: boolean;
  toggleTheme: () => void;
}

/** The one site colour. The owner chose to keep it fixed, so visitors cannot change it. */
export const SITE_PALETTE: PaletteName = "cobalt";

const THEME_KEY = "cx-theme";

/** Runs before paint so a saved light theme never flashes. */
export const THEME_INIT_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem("${THEME_KEY}");if(t==="light")d.classList.remove("dark");d.dataset.palette="${SITE_PALETTE}"}catch(e){}`;

const Ctx = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Dark is what the server renders; a saved light theme is applied after mount.
  const [theme, setTheme] = useState<Theme>("dark");
  const palette = SITE_PALETTE;
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "light") setTheme("light");
    } catch {
      // storage unavailable: keep defaults
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const d = document.documentElement;
    d.classList.toggle("dark", theme === "dark");
    d.dataset["palette"] = palette;
  }, [theme, palette]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const value = useMemo<ThemeValue>(
    () => ({ theme, palette, colors: PALETTES[palette].colors, reduced, toggleTheme }),
    [theme, palette, reduced, toggleTheme],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTheme must be used inside ThemeProvider");
  return v;
}
