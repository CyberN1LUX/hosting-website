import { useState } from "react";

import { getStatusSnapshot } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DemoChip, SectionHead } from "../shell";

const R = 78;
const C = 2 * Math.PI * R;

export function Status() {
  const { regions, services } = getStatusSnapshot();
  const [sel, setSel] = useState(regions[0]?.id ?? "");
  const region = regions.find((r) => r.id === sel) ?? regions[0];
  if (!region) return null;
  const ok = region.state === "operational";

  return (
    <section id="status" className="cx-sec cx-in">
      <SectionHead label="Server status" title="Is it up? Look here.">
        Region health and service state at a glance. <DemoChip className="ml-1 align-middle" />
      </SectionHead>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="cx-card bg-card p-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Region">
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={r.id === region.id}
                onClick={() => setSel(r.id)}
                className={cn(
                  "cx-chip cursor-pointer transition-colors",
                  r.id === region.id ? "border-primary bg-primary text-primary-foreground" : "text-soft hover:text-primary",
                )}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div className="mt-6 grid place-items-center">
            <svg viewBox="0 0 200 200" className="w-[min(100%,300px)]" role="img" aria-label={`${region.name}: ${Math.round(region.health * 100)}% of nodes healthy (demo)`}>
              <circle cx="100" cy="100" r="96" fill="none" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="2 7" className="cx-orbit" />
              <circle cx="100" cy="100" r={R} fill="none" stroke="var(--border)" strokeWidth="14" />
              <circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke={ok ? "var(--online)" : "var(--warn)"}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${C * region.health} ${C}`}
                transform="rotate(-90 100 100)"
                style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.2,0.8,0.2,1), stroke 0.4s" }}
              />
              <circle cx="100" cy="100" r="58" fill="var(--background)" />
              <text x="100" y="98" textAnchor="middle" className="fill-foreground font-display font-extrabold" fontSize="34" letterSpacing="-1">
                {Math.round(region.health * 100)}%
              </text>
              <text x="100" y="118" textAnchor="middle" className="fill-muted-foreground font-mono" fontSize="8" letterSpacing="1">
                NODES HEALTHY
              </text>
            </svg>
          </div>
          <div className="mt-5 flex items-center gap-2">
            <span className={cn("cx-dot cx-dot-live", ok ? "text-online-ink" : "text-warn")} />
            <p className="font-semibold">
              {region.name} · {ok ? "Operational" : "Degraded"}
            </p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{region.note}</p>
        </div>
        <div className="cx-card p-6">
          <p className="cx-label">Services</p>
          <ul className="mt-4 divide-y divide-border">
            {services.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-3 py-3.5">
                <span className="font-semibold">{s.name}</span>
                <span className={cn("cx-chip", s.state === "operational" ? "text-online-ink" : "text-warn")}>
                  <span className="cx-dot" />
                  {s.state === "operational" ? "Operational" : "Degraded"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Sample values for this preview. Real status will be read from the servers once the backend is connected.</p>
        </div>
      </div>
    </section>
  );
}
