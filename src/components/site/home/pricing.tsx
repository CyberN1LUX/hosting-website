import { Check } from "lucide-react";
import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { formatInr, formatRam, getPlans, type PlanId } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DemoChip, SectionHead } from "../shell";

/** Plan radio cards, shared by the pricing section and the new-server wizard. */
export function PlanPicker({ value, onChange, label = "Plan" }: { value: PlanId; onChange: (p: PlanId) => void; label?: string }) {
  const plans = getPlans();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const i = plans.findIndex((p) => p.id === value);
    const next = plans[(i + dir + plans.length) % plans.length];
    if (!next) return;
    onChange(next.id);
    e.currentTarget.querySelector<HTMLElement>(`[data-plan="${next.id}"]`)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-5 md:grid-cols-3" onKeyDown={onKey}>
      {plans.map((p) => {
        const on = p.id === value;
        return (
          <div
            key={p.id}
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-plan={p.id}
            onClick={() => onChange(p.id)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                onChange(p.id);
              }
            }}
            className={cn("cx-card cx-card-hover cx-plan flex cursor-pointer flex-col p-6")}
          >
            <div className="flex items-center gap-3">
              <span className="cx-radio" />
              <h3 className="font-display text-xl font-extrabold tracking-tight">{p.name}</h3>
              {p.featured && <span className="cx-chip ml-auto text-primary">Recommended</span>}
            </div>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="cx-disp text-5xl">{formatInr(p.priceInr)}</span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </p>
            <DemoChip className="mt-2 self-start">Placeholder price</DemoChip>
            <p className="mt-4 text-sm text-soft">{p.blurb}</p>
            <dl className="mt-5 grid grid-cols-3 gap-2 border-y py-4 text-center">
              {[
                ["RAM", formatRam(p.ramMb)],
                ["CPU", `${p.cpuPct}%`],
                ["Storage", `${p.storageGb} GB`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="cx-label text-muted-foreground">{k}</dt>
                  <dd className="mt-1 font-display font-extrabold">{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-4 space-y-2 text-sm text-soft">
              {p.perks.map((perk) => (
                <li key={perk} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-online-ink" aria-hidden="true" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function Pricing({ plan, onPlan }: { plan: PlanId; onPlan: (p: PlanId) => void }) {
  return (
    <section id="pricing" className="cx-sec cx-in">
      <SectionHead label="Pricing" title="Start free. Grow when the bot does.">
        Prices below are placeholders in ₹ while the plans are being finalised.
      </SectionHead>
      <PlanPicker value={plan} onChange={onPlan} />
      <div className="mt-8">
        <Button asChild size="lg">
          <a href="#signup">Continue with {getPlans().find((p) => p.id === plan)?.name}</a>
        </Button>
      </div>
    </section>
  );
}
