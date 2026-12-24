import { useEffect, useRef } from "react";
import { buildBubbles, clamp, mulberry32, type Bubble } from "@/lib/bubbles";
import { LOGO } from "./logo";

export type BubbleMask =
  | { kind: "text"; text: string; /** fraction of the width the word spans */ fit: number; baseline: number }
  | { kind: "logo"; cx: number; cy: number; /** logo box as a fraction of the field's height */ size: number }
  | null;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  c: number;
  life: number;
}
type Live = Bubble & { ox: number; oy: number; s: number };

const FONT = '"Poppins", ui-sans-serif, system-ui, sans-serif';

// A seeded, living confetti field on canvas. Bubbles drift, scatter from the
// pointer and pop on click. A mask either keeps only what's inside a word, or
// knocks the logo out of the field so the page shows through.
// The canvas stops drawing while it is off screen or the tab is hidden.
export function BubblesCanvas({
  seed,
  colors,
  density = 1,
  scale = 1,
  mask = null,
  reduced,
  interactive = true,
  onPop,
}: {
  seed: number;
  colors: readonly string[];
  density?: number;
  scale?: number;
  mask?: BubbleMask;
  reduced: boolean;
  interactive?: boolean;
  onPop?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ colors, mask, onPop });
  live.current = { colors, mask, onPop };
  const redraw = useRef<() => void>(() => {});
  const maskKey = mask ? JSON.stringify(mask) : "";

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d", { willReadFrequently: interactive });
    if (!cv || !ctx) return;
    const host = cv.parentElement?.parentElement ?? cv.parentElement ?? cv;
    const rand = mulberry32(seed ^ 0x5bd1e995);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let list: Live[] = [];
    let sparks: Spark[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    let knock: HTMLCanvasElement | null = null;
    const ptr = { x: -1e4, y: -1e4, on: false, dx: 0, dy: 0 };

    const buildKnock = () => {
      const m = live.current.mask;
      knock = null;
      if (!m || m.kind !== "logo" || typeof Path2D !== "function" || !w || !h) return;
      const off = document.createElement("canvas");
      off.width = Math.round(w * dpr);
      off.height = Math.round(h * dpr);
      const o = off.getContext("2d");
      if (!o) return;
      const s = (h * m.size) / 100;
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.translate(m.cx * w - s * 50, m.cy * h - s * 50);
      o.scale(s, s);
      o.lineJoin = "round";
      o.strokeStyle = "#000";
      o.fillStyle = "#000";
      o.lineWidth = 9;
      o.stroke(new Path2D(LOGO.hex));
      o.beginPath();
      o.arc(50, 50, LOGO.dot, 0, Math.PI * 2);
      o.fill();
      o.translate(50, 50);
      o.rotate(-Math.PI / 4);
      o.translate(-50, -50);
      o.lineWidth = 3;
      const p = new Path2D(LOGO.pointer);
      o.fill(p);
      o.stroke(p);
      knock = off;
    };

    let textSize = 0;
    let textFor = "";
    const draw = (t: number) => {
      const { colors: cols, mask: m } = live.current;
      const n = cols.length || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cols[0] ?? "#2233ff";
      ctx.fillRect(0, 0, w, h);
      const ts = t / 1000;
      const R = Math.max(70, Math.min(h, w) * 0.34);
      for (const b of list) {
        let tx = 0;
        let ty = 0;
        if (ptr.on) {
          const dx = b.x + b.ox - ptr.x;
          const dy = b.y + b.oy - ptr.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = R + b.r;
          if (d < reach) {
            const f = 1 - d / reach;
            const push = f * f * R * 0.6;
            tx = (dx / d) * push + ptr.dx * f * 0.6;
            ty = (dy / d) * push + ptr.dy * f * 0.6;
          }
        }
        if (reduced) {
          b.ox = tx;
          b.oy = ty;
          b.s = 1;
        } else {
          b.ox += (tx - b.ox) * 0.09;
          b.oy += (ty - b.oy) * 0.09;
          b.s += (1 - b.s) * 0.07;
        }
        const wx = reduced ? 0 : Math.sin(ts * b.sp + b.ph) * b.amp;
        const wy = reduced ? 0 : Math.cos(ts * b.sp * 0.8 + b.ph) * b.amp;
        ctx.fillStyle = cols[b.c % n] ?? "#2233ff";
        ctx.beginPath();
        ctx.arc(b.x + b.ox + wx, b.y + b.oy + wy, Math.max(0.1, b.r * b.s), 0, Math.PI * 2);
        ctx.fill();
      }
      ptr.dx *= 0.85;
      ptr.dy *= 0.85;
      if (sparks.length) {
        for (const s of sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.94;
          s.vy = s.vy * 0.94 - 0.05;
          s.life -= 0.022;
          if (s.life <= 0) continue;
          ctx.fillStyle = cols[s.c % n] ?? "#2233ff";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
          ctx.fill();
        }
        sparks = sparks.filter((s) => s.life > 0);
      }
      if (m && m.kind === "text") {
        const key = m.text + "|" + w + "|" + h + "|" + m.fit;
        if (key !== textFor) {
          ctx.font = "800 100px " + FONT;
          const mw = ctx.measureText(m.text).width || 1;
          textSize = Math.min((100 * w * m.fit) / mw, h * 1.32);
          textFor = key;
        }
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = "#000";
        ctx.font = "800 " + textSize.toFixed(1) + "px " + FONT;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "center";
        ctx.fillText(m.text, w / 2, h * m.baseline);
      } else if (knock) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(knock, 0, 0);
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !visible || !w || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    redraw.current = () => {
      buildKnock();
      if (!running) draw(performance.now());
    };

    const resize = () => {
      // layout size, not the transformed box: a rotated ribbon must not stretch its bubbles
      if (!cv.clientWidth || !cv.clientHeight) return;
      w = cv.clientWidth;
      h = cv.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      list = buildBubbles(seed, w, h, live.current.colors.length, density, scale).map((b) => ({ ...b, ox: 0, oy: 0, s: 1 }));
      textFor = "";
      buildKnock();
      draw(performance.now());
      start();
    };

    const local = (e: PointerEvent): [number, number] => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      if (ptr.on) {
        ptr.dx = clamp(x - ptr.x, -40, 40);
        ptr.dy = clamp(y - ptr.y, -40, 40);
      }
      ptr.x = x;
      ptr.y = y;
      ptr.on = x >= -40 && y >= -40 && x <= w + 40 && y <= h + 40;
      if (!running) draw(performance.now());
    };
    const onLeave = () => {
      ptr.on = false;
      if (!running) draw(performance.now());
    };
    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("a,button,input,label,select,textarea")) return;
      const [x, y] = local(e);
      if (x < 0 || y < 0 || x > w || y > h) return;
      // only what you can see pops: the pixel under the pointer must be painted
      const px = ctx.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data;
      if ((px[3] ?? 0) < 10) return;
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        if (!b) continue;
        if (Math.hypot(b.x + b.ox - x, b.y + b.oy - y) > b.r * b.s + 2) continue;
        const n = live.current.colors.length;
        const old = b.c;
        b.c = 1 + ((b.c + Math.floor(rand() * (n - 2))) % Math.max(1, n - 1));
        b.s = reduced ? 1 : 0;
        if (!reduced) {
          for (let k = 0; k < 9; k++) {
            const a = (k / 9) * Math.PI * 2 + rand() * 0.5;
            const sp = 2 + rand() * 4;
            sparks.push({ x: b.x + b.ox, y: b.y + b.oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: b.r * (0.18 + rand() * 0.22), c: old, life: 1 });
          }
        }
        live.current.onPop?.();
        if (!running) draw(performance.now());
        break;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting);
      if (visible) start();
      else stop();
    });
    io.observe(cv);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);
    if (interactive) {
      host.addEventListener("pointermove", onMove as EventListener, { passive: true });
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown as EventListener);
      host.addEventListener("pointerup", onUp as EventListener);
    }
    // the webfont changes the word's width once it arrives
    let alive = true;
    void document.fonts.ready.then(() => {
      if (!alive) return;
      textFor = "";
      if (!running) draw(performance.now());
    });
    return () => {
      alive = false;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      host.removeEventListener("pointermove", onMove as EventListener);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown as EventListener);
      host.removeEventListener("pointerup", onUp as EventListener);
    };
  }, [seed, density, scale, reduced, interactive]);

  // palette swaps and mask changes repaint without reshuffling
  useEffect(() => {
    redraw.current();
  }, [colors, maskKey]);

  return (
    <div className="cx-bub" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
