import { Pause, Play } from "lucide-react";
import { useMemo, useRef, useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { bubbleCss } from "@/lib/bubbles";
import { useTheme } from "../theme";

const WORDS = ["DISCORD", "TELEGRAM", "PYTHON", "NODE.JS", "MINECRAFT"];

function Marquee({ reverse, duration }: { reverse?: boolean; duration: number }) {
  // two identical halves, so sliding by -50% loops without a seam
  const half = [...WORDS, ...WORDS, ...WORDS];
  return (
    <div className={"cx-marq" + (reverse ? " cx-marq-r" : "")} style={{ "--d": `${duration}s` } as CSSProperties} aria-hidden="true">
      {[0, 1].map((k) =>
        half.map((w, i) => (
          <span key={`${k}-${i}`} className="cx-marq-item">
            {w}
            <span className="opacity-60">·</span>
          </span>
        )),
      )}
    </div>
  );
}

const RIBS = [
  { x: "50%", y: "34%", w: "135%", r: "-9deg", k: 14, kind: "bubble", d: 70, rev: false },
  { x: "50%", y: "58%", w: "135%", r: "7deg", k: -10, kind: "ink", d: 56, rev: true },
  { x: "50%", y: "80%", w: "135%", r: "-4deg", k: 20, kind: "bubble", d: 84, rev: false },
] as const;

export function Ribbons() {
  const { colors } = useTheme();
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement | null>(null);
  const bg = useMemo(() => [bubbleCss(71, colors, 70, 34), bubbleCss(503, colors, 70, 34)], [colors]);

  return (
    <section aria-label="What you can host: Discord, Telegram, Python, Node.js, Minecraft" className="relative">
      <div
        ref={stage}
        className="cx-stage"
        data-paused={paused}
        onPointerMove={(e) => {
          const el = stage.current;
          if (!el) return;
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
          el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        }}
      >
        <div className="cx-stage-type cx-disp" aria-hidden="true">
          BUILT
          <br />
          FOR BOTS
        </div>
        {RIBS.map((rb, i) => (
          <div
            key={i}
            className={"cx-rib flex items-center" + (rb.kind === "ink" ? " cx-rib-ink" : " text-on-band")}
            style={
              {
                "--x": rb.x,
                "--y": rb.y,
                "--w": rb.w,
                "--r": rb.r,
                "--k": rb.k,
                ...(rb.kind === "bubble" ? { background: bg[i === 0 ? 0 : 1] } : {}),
              } as CSSProperties
            }
          >
            <Marquee reverse={rb.rev} duration={rb.d} />
          </div>
        ))}
        <Button size="xs" variant="secondary" className="absolute bottom-4 right-4 z-10" onClick={() => setPaused((p) => !p)}>
          {paused ? <Play /> : <Pause />}
          {paused ? "Play ribbons" : "Pause ribbons"}
        </Button>
      </div>
    </section>
  );
}
