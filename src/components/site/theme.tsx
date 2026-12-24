import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PALETTES, isPaletteName, type PaletteName } from "@/lib/bubbles";

export type Theme = "dark" | "light";

interface ThemeValue {
  theme: Theme;
  palette: PaletteName;
  /** Bubble colours of the active palette. */
  colors: readonly string[];
  /** The visitor prefers reduced motion. */
  reduced: boolean;
  toggleTheme: () => void;
  setPalette: (p: PaletteName) => void;
}

const THEME_KEY = "cx-theme";
const PALETTE_KEY = "cx-palette";

/** Runs before paint so a saved light theme or palette never flashes. */
export const THEME_INIT_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem("${THEME_KEY}"),p=localStorage.getItem("${PALETTE_KEY}");if(t==="light")d.classList.remove("dark");if(p)d.dataset.palette=p}catch(e){}`;

const Ctx = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Dark + Cobalt is what the server renders; saved choices are applied after mount.
  const [theme, setTheme] = useState<Theme>("dark");
  const [palette, setPaletteState] = useState<PaletteName>("cobalt");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "light") setTheme("light");
      const p = localStorage.getItem(PALETTE_KEY);
      if (isPaletteName(p)) setPaletteState(p);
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

  const setPalette = useCallback((p: PaletteName) => {
    setPaletteState(p);
    try {
      localStorage.setItem(PALETTE_KEY, p);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<ThemeValue>(
    () => ({ theme, palette, colors: PALETTES[palette].colors, reduced, toggleTheme, setPalette }),
    [theme, palette, reduced, toggleTheme, setPalette],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTheme must be used inside ThemeProvider");
  return v;
}
