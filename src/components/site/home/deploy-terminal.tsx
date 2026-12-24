import { Pause, Play, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DemoChip } from "../shell";
import { useTheme } from "../theme";

const LINES: { text: string; tone?: "cmd" | "ok" | "dim" }[] = [
  { text: "$ cx deploy ./moderator-bot", tone: "cmd" },
  { text: "Uploading 14 files (38 KB)… done" },
  { text: "Detected runtime: Node.js", tone: "dim" },
  { text: "$ npm install", tone: "cmd" },
  { text: "added 62 packages" },
  { text: "Reading DISCORD_TOKEN from environment variables", tone: "dim" },
  { text: "$ node index.js", tone: "cmd" },
  { text: "Loaded 12 slash commands" },
  { text: "● Bot is online", tone: "ok" },
];
const TOTAL = LINES.reduce((n, l) => n + l.text.length, 0);

export function DeployTerminal() {
  const { reduced } = useTheme();
  const [typed, setTyped] = useState(0);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  const seen = useRef(false);

  // start typing the first time the terminal scrolls into view
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (reduced) {
      setTyped(TOTAL);
      return;
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !seen.current) {
        seen.current = true;
        setPlaying(true);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTyped((n) => {
        if (n >= TOTAL) {
          setPlaying(false);
          return n;
        }
        return n + 1;
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [playing]);

  const done = typed >= TOTAL;
  let left = typed;
  const shown: { text: string; tone: string | undefined; last: boolean }[] = [];
  for (const l of LINES) {
    if (left <= 0) break;
    const take = Math.min(left, l.text.length);
    shown.push({ text: l.text.slice(0, take), tone: l.tone, last: take < l.text.length });
    left -= take;
  }

  return (
    <section className="cx-in pb-[clamp(40px,7vw,90px)]">
      <div ref={box} className="cx-card overflow-hidden bg-card">
        <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3">
          <span className="cx-label">Live deploy</span>
          <DemoChip>Demo run</DemoChip>
          <div className="ml-auto flex gap-2">
            {!done && !reduced && (
              <Button size="xs" variant="secondary" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause /> : <Play />}
                {playing ? "Pause" : "Play"}
              </Button>
            )}
            {!reduced && (
              <Button
                size="xs"
                variant="secondary"
                onClick={() => {
                  setTyped(0);
                  setPlaying(true);
                }}
              >
                <RotateCw />
                Replay
              </Button>
            )}
          </div>
        </div>
        <pre className="min-h-[264px] overflow-x-auto px-5 py-5 font-mono text-[13px] leading-7 text-soft" aria-label="Deploy log: upload, install, start, bot is online">
          {shown.map((l, i) => (
            <div key={i} className={l.tone === "cmd" ? "text-foreground" : l.tone === "ok" ? "font-medium text-online-ink" : l.tone === "dim" ? "text-muted-foreground" : undefined}>
              {l.text}
              {(l.last || (i === shown.length - 1 && !done)) && <span className="cx-caret" />}
            </div>
          ))}
          {shown.length === 0 && <span className="cx-caret" />}
        </pre>
      </div>
    </section>
  );
}
