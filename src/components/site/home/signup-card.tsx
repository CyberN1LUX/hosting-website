import { useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { getSession, planById, rememberNewServerChoice, serverIdFor, type PlanId } from "@/lib/api";
import { bubbleCss } from "@/lib/bubbles";
import { LogoMark } from "../logo";
import { SectionHead } from "../shell";
import { useTheme } from "../theme";

export function SignupCard({ plan }: { plan: PlanId }) {
  const { colors, reduced } = useTheme();
  const navigate = useNavigate();
  const [bot, setBot] = useState("");
  const card = useRef<HTMLDivElement | null>(null);
  const bg = useMemo(() => bubbleCss(808, colors, 60, 54), [colors]);
  const name = bot.trim() || "my-first-bot";
  const id = serverIdFor(name, plan);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const typed = bot.trim();
    if (getSession()) {
      await navigate({ to: "/new", search: typed ? { plan, name: typed } : { plan } });
      return;
    }
    rememberNewServerChoice({ plan, name: typed });
    await navigate({ to: "/signup" });
  };

  return (
    <section id="signup" className="cx-sec cx-in">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHead label="Sign up" title="Name your bot. Get a server.">
            Type a name and watch the server card fill in.
          </SectionHead>
          <form onSubmit={submit} className="max-w-md space-y-4" noValidate>
            <div>
              <label htmlFor="su-bot" className="cx-label mb-2 block">
                Bot name
              </label>
              <input id="su-bot" className="cx-field" placeholder="my-first-bot" value={bot} maxLength={28} onChange={(e) => setBot(e.target.value)} autoComplete="off" />
            </div>
            <Button type="submit" size="lg">
              Create my server
            </Button>
          </form>
        </div>
        <div
          className="cx-tilt-wrap grid place-items-center"
          onPointerMove={(e) => {
            const el = card.current;
            if (!el || reduced) return;
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.setProperty("--rx", `${(x * 16).toFixed(1)}deg`);
            el.style.setProperty("--ry", `${(-y * 14).toFixed(1)}deg`);
            el.style.setProperty("--sx", `${(100 - (x + 0.5) * 100).toFixed(0)}%`);
          }}
          onPointerLeave={() => {
            const el = card.current;
            if (!el) return;
            el.style.setProperty("--rx", "0deg");
            el.style.setProperty("--ry", "0deg");
          }}
        >
          <div ref={card} className="cx-tilt" style={{ background: bg } as CSSProperties} aria-label={`Server card preview: ${name}, ${planById(plan).name} plan, ID ${id}`} role="img">
            <div className="cx-tilt-rib">
              <span className="px-6 font-display text-[clamp(16px,2.4vw,24px)] font-extrabold tracking-tight">{name}</span>
            </div>
            <div className="absolute left-5 top-4 flex items-center gap-2">
              <LogoMark size={28} />
              <span className="font-display font-extrabold">CXDENAZ</span>
            </div>
            <span className="cx-chip absolute right-5 top-5 bg-background/20">{planById(plan).name} plan</span>
            <div className="absolute bottom-4 left-5">
              <p className="font-mono text-[10px] uppercase tracking-widest opacity-80">Server ID</p>
              <p className="font-mono text-lg font-medium">{id}</p>
            </div>
            <span className="cx-chip absolute bottom-5 right-5 bg-background/20">
              <span className="cx-dot cx-dot-live" />
              Ready
            </span>
            <div className="cx-tilt-shine" />
          </div>
        </div>
      </div>
    </section>
  );
}
