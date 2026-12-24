import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PlanPicker } from "@/components/site/home/pricing";
import { SERVICE_ICONS } from "@/components/site/home/services";
import { Shell } from "@/components/site/shell";
import { Button } from "@/components/ui/button";
import { createServer, getServices, takeNewServerChoice, type PlanId, type ServiceType } from "@/lib/api";
import { cn } from "@/lib/utils";

const TITLE = "New server — CXDENAZ";
const DESC = "Create a CXDENAZ server in four steps: choose a type, a runtime, a plan and upload your files.";

const PLAN_IDS: readonly PlanId[] = ["free", "starter", "pro"];

export const Route = createFileRoute("/new")({
  // the home sign-up hands over the plan and bot name the visitor already chose
  validateSearch: (search: Record<string, unknown>): { plan?: PlanId; name?: string } => {
    const out: { plan?: PlanId; name?: string } = {};
    const plan = PLAN_IDS.find((id) => id === search["plan"]);
    const name = search["name"];
    if (plan) out.plan = plan;
    if (typeof name === "string" && name.trim()) out.name = name.trim().slice(0, 28);
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewServer,
});

const STEPS = ["Type", "Runtime", "Plan", "Files"] as const;

function NewServer() {
  const navigate = useNavigate();
  const picked = Route.useSearch();
  const services = getServices();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<ServiceType>("discord");
  const [runtime, setRuntime] = useState(services[0]?.runtimes[0] ?? "Node.js");
  const [plan, setPlan] = useState<PlanId>(picked.plan ?? "free");
  const [name, setName] = useState(picked.name ?? "");
  const [files, setFiles] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // a plan and name chosen on the home page before signing in
  useEffect(() => {
    if (picked.plan || picked.name) return;
    const choice = takeNewServerChoice();
    if (choice.plan) setPlan(choice.plan);
    if (choice.name) setName(choice.name);
  }, [picked.plan, picked.name]);

  const service = services.find((s) => s.type === type) ?? services[0];

  const pickType = (t: ServiceType) => {
    setType(t);
    setRuntime(services.find((s) => s.type === t)?.runtimes[0] ?? "");
  };

  const create = async () => {
    setBusy(true);
    try {
      const s = await createServer({ name, type, runtime, plan, files });
      toast.success(`${s.name} is online.`);
      await navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the server.");
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="cx-in py-[clamp(28px,5vw,56px)]">
        <p className="cx-label">New server</p>
        <h1 className="cx-h2 mt-2">Four steps to online.</h1>

        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                disabled={i > step}
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
                className={cn(
                  "flex w-full items-center gap-2 border-t-[3px] pt-3 text-left text-xs font-semibold uppercase tracking-wider",
                  i <= step ? "cursor-pointer border-primary text-primary" : "border-border text-muted-foreground",
                )}
              >
                <span className="font-mono">{i < step ? <Check className="size-4" aria-label="done" /> : `0${i + 1}`}</span>
                <span className="truncate">{s}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 min-h-[280px]">
          {step === 0 && (
            <div role="radiogroup" aria-label="Server type" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((s) => {
                const Icon = SERVICE_ICONS[s.type];
                return (
                  <button key={s.type} type="button" role="radio" aria-checked={type === s.type} onClick={() => pickType(s.type)} className="cx-card cx-card-hover cx-plan flex cursor-pointer flex-col justify-start p-5 text-left">
                    <span className="flex items-center justify-between">
                      <Icon className="size-7 text-primary" aria-hidden="true" />
                      <span className="cx-radio" />
                    </span>
                    <span className="mt-4 block font-display text-lg font-extrabold tracking-tight">{s.title}</span>
                    <span className="mt-1 block text-sm text-soft">{s.summary}</span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 1 && service && (
            <div role="radiogroup" aria-label="Runtime" className="grid max-w-xl gap-4 sm:grid-cols-2">
              {service.runtimes.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={runtime === r} onClick={() => setRuntime(r)} className="cx-card cx-card-hover cx-plan flex cursor-pointer items-center gap-3 p-5 text-left">
                  <span className="cx-radio" />
                  <span className="font-display text-lg font-extrabold tracking-tight">{r}</span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && <PlanPicker value={plan} onChange={setPlan} />}

          {step === 3 && (
            <div className="grid max-w-2xl gap-5">
              <div>
                <label htmlFor="ns-name" className="cx-label mb-2 block">
                  Server name
                </label>
                <input id="ns-name" className="cx-field" placeholder="my-bot" value={name} maxLength={28} onChange={(e) => setName(e.target.value)} autoComplete="off" />
              </div>
              <label className="cx-card flex cursor-pointer flex-col items-center gap-3 border-dashed bg-card p-8 text-center focus-within:border-primary hover:border-primary">
                <Upload className="size-7 text-primary" aria-hidden="true" />
                <span className="font-semibold">Choose your bot files or a ZIP</span>
                <span className="text-sm text-muted-foreground">A ZIP or the files of your bot.</span>
                <input type="file" multiple className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))} />
              </label>
              {files.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Selected files">
                  {files.map((f) => (
                    <li key={f} className="cx-chip max-w-full text-soft">
                      <span className="truncate normal-case">{f}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="font-mono text-xs text-muted-foreground">
                {service?.title} · {runtime} · {plan} plan
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 flex gap-3">
          <Button variant="secondary" disabled={step === 0 || busy} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button disabled={busy} onClick={() => void create()}>
              {busy ? "Deploying…" : "Deploy server"}
            </Button>
          )}
        </div>
      </div>
    </Shell>
  );
}
