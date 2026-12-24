import { Bot, Box, ChevronDown, Globe, Send, type LucideIcon } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";

import { getServices, type ServiceType } from "@/lib/api";
import { bubbleCss } from "@/lib/bubbles";
import { SectionHead } from "../shell";
import { useTheme } from "../theme";

export const SERVICE_ICONS: Record<ServiceType, LucideIcon> = { discord: Bot, telegram: Send, web: Globe, minecraft: Box };

export function Services() {
  const { colors } = useTheme();
  const services = getServices();
  const [open, setOpen] = useState<ServiceType | null>(null);
  const fills = useMemo(() => services.map((_, i) => bubbleCss(300 + i * 17, colors, 44, 40)), [services, colors]);

  return (
    <section id="services" className="cx-sec cx-in">
      <SectionHead label="Services" title="Four things we keep running.">
        Pick what you are hosting. Each one gets the same dashboard: console, files, variables and a start button.
      </SectionHead>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((s, i) => {
          const Icon = SERVICE_ICONS[s.type];
          const isOpen = open === s.type;
          return (
            <article key={s.type} className="cx-card cx-card-hover cx-svc flex flex-col" data-open={isOpen}>
              <div
                className="cx-svc-top"
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--px", `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty("--py", `${e.clientY - r.top}px`);
                }}
              >
                <div className="cx-svc-fill" style={{ background: fills[i] } as CSSProperties} aria-hidden="true" />
                <span className="cx-svc-code" aria-hidden="true">
                  {s.code}
                </span>
                <Icon className="cx-svc-icon size-7" aria-hidden="true" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl font-extrabold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-sm text-soft">{s.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.runtimes.map((r) => (
                    <span key={r} className="cx-chip text-primary">
                      {r}
                    </span>
                  ))}
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-soft">
                  {s.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="cx-dot mt-1.5 text-online-ink" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="cx-more mt-2" data-open={isOpen}>
                  <div>
                    <p id={`svc-${s.type}`} className="pt-3 text-sm text-muted-foreground" hidden={!isOpen}>
                      {s.detail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-auto flex cursor-pointer items-center gap-1.5 pt-4 text-xs font-semibold uppercase tracking-wider text-primary"
                  aria-expanded={isOpen}
                  aria-controls={`svc-${s.type}`}
                  onClick={() => setOpen(isOpen ? null : s.type)}
                >
                  Details
                  <ChevronDown className={"size-4 transition-transform" + (isOpen ? " rotate-180" : "")} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
