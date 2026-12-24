// Seeded "bubble" confetti shared by every canvas and CSS bubble surface.
// Each bubble on the site stands for a bot.

export type PaletteName = "cobalt" | "aurora" | "nebula" | "solar";

export interface Palette {
  name: string;
  /** Swatch shown in the palette switcher. */
  swatch: string;
  /** Bubble colours. The first is the ground the others sit on. */
  colors: readonly string[];
}

export const PALETTES: Record<PaletteName, Palette> = {
  cobalt: {
    name: "Cobalt",
    swatch: "#2233ff",
    colors: ["#2f47ff", "#1a2cff", "#3d63ff", "#1e88ff", "#27b4f5", "#12d0ff", "#1fe3c0", "#41ef96", "#7f93ff", "#b5c3ff", "#dfe6ff", "#0f1fc4", "#5a46ff"],
  },
  aurora: {
    name: "Aurora",
    swatch: "#00876a",
    colors: ["#00a884", "#007a63", "#00c49a", "#25e0a7", "#7ef5c4", "#00b3c7", "#1f8fff", "#a8f0d8", "#d9fff1", "#00594a", "#5be37f", "#c6f86a"],
  },
  nebula: {
    name: "Nebula",
    swatch: "#6a22ff",
    colors: ["#6f3cff", "#4b1fd6", "#8f5bff", "#c04dff", "#ff4fd2", "#ff8ad9", "#3d6bff", "#b8a4ff", "#ead9ff", "#2a118f", "#ff6f91", "#7cd3ff"],
  },
  solar: {
    name: "Solar",
    swatch: "#e23d00",
    colors: ["#ff5a1f", "#e23d00", "#ff7a00", "#ffa400", "#ffd23f", "#ff3d6e", "#ff8f6b", "#ffe08a", "#fff1cc", "#b52a00", "#ff5fa2", "#ffc2a1"],
  },
};

export const PALETTE_ORDER: PaletteName[] = ["cobalt", "aurora", "nebula", "solar"];

export function isPaletteName(v: unknown): v is PaletteName {
  return typeof v === "string" && (PALETTE_ORDER as string[]).includes(v);
}

export function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Bubble {
  x: number;
  y: number;
  r: number;
  c: number;
  ph: number;
  amp: number;
  sp: number;
}

// A seeded confetti of circles covering a w × h field. Big ones go first so
// the small ones layer on top.
export function buildBubbles(seed: number, w: number, h: number, nColors: number, density = 1, scale = 1): Bubble[] {
  const rnd = mulberry32(seed);
  const unit = Math.max(6, Math.min(w, h) * 0.12 * scale);
  const n = Math.round(clamp(((w * h) / (unit * unit * 1.25)) * density, 12, 1400));
  const out: Bubble[] = [];
  for (let i = 0; i < n; i++) {
    const r = unit * (0.22 + 1.3 * Math.pow(rnd(), 2.3));
    out.push({
      x: rnd() * (w + r) - r / 2,
      y: rnd() * (h + r) - r / 2,
      r,
      c: 1 + Math.floor(rnd() * Math.max(1, nColors - 1)),
      ph: rnd() * Math.PI * 2,
      amp: 1 + rnd() * 3.5,
      sp: 0.25 + rnd() * 0.6,
    });
  }
  return out.sort((a, b) => b.r - a.r);
}

// The same confetti as a CSS background, for small surfaces that don't need a
// live canvas: hard-edged radial gradients over the ground colour.
export function bubbleCss(seed: number, colors: readonly string[], n = 34, maxR = 46): string {
  const rnd = mulberry32(seed);
  const ground = colors[0] ?? "#2233ff";
  const layers: string[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.round(6 + (maxR - 6) * Math.pow(rnd(), 1.8));
    const x = Math.round(rnd() * 100);
    const y = Math.round(rnd() * 100);
    const c = colors[1 + Math.floor(rnd() * Math.max(1, colors.length - 1))] ?? ground;
    layers.push(`radial-gradient(circle at ${x}% ${y}%, ${c} 0 ${r}px, transparent ${r + 0.6}px)`);
  }
  return layers.reverse().join(", ") + ", " + ground;
}
