import { Link, createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { File, Folder, Play, Plus, RefreshCw, RotateCw, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SERVICE_ICONS } from "@/components/site/home/services";
import { DemoChip, Shell } from "@/components/site/shell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  canRenew,
  deleteEnvVar,
  formatRam,
  getSession,
  onSessionChange,
  listServers,
  planById,
  renewServer,
  sendCommand,
  serverAction,
  setEnvVar,
  signOut,
  type Server,
  type ServerAction,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const TITLE = "Dashboard — CXDENAZ";
const DESC = "Manage your CXDENAZ servers: start, stop, restart, console, files and environment variables.";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: () => listServers(),
  component: Dashboard,
  errorComponent: DashboardError,
  notFoundComponent: () => (
    <Shell>
      <p className="cx-in py-20 text-soft">That server does not exist.</p>
    </Shell>
  ),
});

function DashboardError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <div className="cx-in py-20">
        <h1 className="cx-h2">The dashboard did not load.</h1>
        <p className="mt-3 text-soft">{error instanceof Error ? error.message : "Something went wrong."}</p>
        <Button
          className="mt-6"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </div>
    </Shell>
  );
}

function Meter({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="cx-label text-muted-foreground">{label}</span>
        <span className="font-mono text-xs text-soft">{text}</span>
      </div>
      <div className="cx-bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: Server["status"] }) {
  return <span className={cn("cx-dot", status === "online" ? "cx-dot-live text-online-ink" : "text-muted-foreground")} />;
}

function Dashboard() {
  const initial = Route.useLoaderData();
  const router = useRouter();
  const [servers, setServers] = useState<Server[]>(initial);
  const [selId, setSelId] = useState(initial[0]?.id ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [who, setWho] = useState<string | null>(null);
  const [cmd, setCmd] = useState("");
  const [envKey, setEnvKey] = useState("");
  const [envVal, setEnvVal] = useState("");
  const logEnd = useRef<HTMLDivElement | null>(null);

  useEffect(() => setServers(initial), [initial]);
  useEffect(() => {
    const read = () => setWho(getSession()?.name ?? null);
    read();
    return onSessionChange(read);
  }, []);

  const sel = servers.find((s) => s.id === selId) ?? servers[0];
  const logCount = sel?.logs.length ?? 0;
  useEffect(() => {
    const el = logEnd.current?.parentElement;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logCount, selId]);

  const put = (s: Server) => setServers((list) => list.map((x) => (x.id === s.id ? s : x)));
  const run = async (key: string, fn: () => Promise<Server>, ok?: string) => {
    setBusy(key);
    try {
      put(await fn());
      if (ok) toast.success(ok);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "That did not work.");
    } finally {
      setBusy(null);
    }
  };
  const act = (a: ServerAction) => sel && run(a, () => serverAction(sel.id, a), `${sel.name}: ${a} done`);

  return (
    <Shell>
      <div className="cx-in py-[clamp(28px,5vw,56px)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cx-label">Dashboard {who ? `· ${who}` : ""}</p>
            <h1 className="cx-h2 mt-2">Your servers</h1>
            <DemoChip className="mt-3">Demo servers · changes reset on reload</DemoChip>
          </div>
          <div className="flex gap-2">
            {who && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void signOut().then(() => router.navigate({ to: "/" }));
                }}
              >
                Log out
              </Button>
            )}
            <Button asChild size="sm">
              <Link to="/new">
                <Plus />
                New server
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <ul className="space-y-3" aria-label="Server list">
            {servers.map((s) => {
              const Icon = SERVICE_ICONS[s.type];
              const on = s.id === sel?.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-current={on ? "true" : undefined}
                    onClick={() => setSelId(s.id)}
                    className={cn(
                      "cx-card grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 text-left",
                      on ? "border-primary bg-accent" : "bg-card hover:border-primary",
                    )}
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-background text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{s.name}</span>
                      <span className="block truncate font-mono text-[11px] text-muted-foreground">
                        {s.id} · {s.runtime}
                      </span>
                    </span>
                    <span className={cn("flex items-center gap-1.5 text-xs font-semibold capitalize", s.status === "online" ? "text-online-ink" : "text-muted-foreground")}>
                      <StatusDot status={s.status} />
                      {s.status}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {sel && (
            <section className="cx-card min-w-0 p-5 sm:p-6" aria-label={`Server ${sel.name}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="min-w-0 truncate font-display text-2xl font-extrabold tracking-tight">{sel.name}</h2>
                <span className={cn("cx-chip", sel.status === "online" ? "text-online-ink" : "text-muted-foreground")}>
                  <StatusDot status={sel.status} />
                  {sel.status}
                </span>
                <span className="cx-chip text-primary">{planById(sel.plan).name}</span>
                <span className="cx-chip text-soft">{sel.region}</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" disabled={busy !== null || sel.status === "online"} onClick={() => void act("start")}>
                  <Play />
                  Start
                </Button>
                <Button size="sm" variant="secondary" disabled={busy !== null || sel.status === "offline"} onClick={() => void act("restart")}>
                  <RotateCw className={busy === "restart" ? "animate-spin" : undefined} />
                  Restart
                </Button>
                <Button size="sm" variant="destructive" disabled={busy !== null || sel.status === "offline"} onClick={() => void act("stop")}>
                  <Square />
                  Stop
                </Button>
              </div>

              {canRenew(sel) && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong bg-card p-4">
                  <p className="text-sm">
                    <span className="font-semibold">Free server.</span>{" "}
                    <span className={cn((sel.expiresInDays ?? 0) <= 2 ? "text-warn" : "text-soft")}>
                      Stops in {sel.expiresInDays} day{sel.expiresInDays === 1 ? "" : "s"} unless renewed.
                    </span>
                  </p>
                  <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => void run("renew", () => renewServer(sel.id), "Server renewed")}>
                    <RefreshCw />
                    Renew
                  </Button>
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Meter label="RAM" value={sel.ramUsedMb} max={planById(sel.plan).ramMb} text={`${sel.ramUsedMb} MB / ${formatRam(planById(sel.plan).ramMb)}`} />
                <Meter label="CPU" value={sel.cpuUsedPct} max={planById(sel.plan).cpuPct} text={`${sel.cpuUsedPct}% / ${planById(sel.plan).cpuPct}%`} />
              </div>

              <Tabs defaultValue="console" className="mt-7">
                <TabsList className="h-11 rounded-full bg-card p-1">
                  {["console", "files", "variables"].map((t) => (
                    <TabsTrigger key={t} value={t} className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                      {t}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="console" className="mt-4">
                  <div className="h-64 overflow-y-auto rounded-2xl border bg-card p-4 font-mono text-[12.5px] leading-6 text-soft" role="log" aria-label="Console output" tabIndex={0}>
                    {sel.logs.map((l, i) => (
                      <div key={i} className={l.startsWith(">") ? "text-foreground" : /online|Ready/.test(l) ? "text-online-ink" : undefined}>
                        {l}
                      </div>
                    ))}
                    <div ref={logEnd} />
                  </div>
                  <form
                    className="mt-3 flex gap-2"
                    onSubmit={(e: FormEvent) => {
                      e.preventDefault();
                      const c = cmd.trim();
                      if (!c) return;
                      setCmd("");
                      void run("cmd", () => sendCommand(sel.id, c));
                    }}
                  >
                    <label htmlFor="cmd" className="sr-only">
                      Console command
                    </label>
                    <input id="cmd" className="cx-field h-11 font-mono text-sm" placeholder="Type a command…" value={cmd} onChange={(e) => setCmd(e.target.value)} maxLength={200} autoComplete="off" />
                    <Button type="submit" size="default">
                      Send
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="files" className="mt-4">
                  {sel.files.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
                  ) : (
                    <ul className="divide-y divide-border rounded-2xl border bg-card">
                      {sel.files.map((f) => (
                        <li key={f.name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                          {f.kind === "folder" ? <Folder className="size-4 text-primary" aria-hidden="true" /> : <File className="size-4 text-muted-foreground" aria-hidden="true" />}
                          <span className="truncate font-mono text-sm">{f.name}</span>
                          <span className="font-mono text-xs text-muted-foreground">{f.size}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">Upload and editing switch on when the real backend is connected.</p>
                </TabsContent>

                <TabsContent value="variables" className="mt-4">
                  <ul className="divide-y divide-border rounded-2xl border bg-card">
                    {sel.env.map((v) => (
                      <li key={v.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                        <span className="min-w-0">
                          <span className="block truncate font-mono text-sm font-medium">{v.key}</span>
                          <span className="block truncate font-mono text-xs text-muted-foreground">{v.value ? "•".repeat(Math.min(16, v.value.length)) : "not set"}</span>
                        </span>
                        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${v.key}`} onClick={() => void run("env", () => deleteEnvVar(sel.id, v.key))}>
                          <Trash2 />
                        </Button>
                      </li>
                    ))}
                    {sel.env.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">No variables yet.</li>}
                  </ul>
                  <form
                    className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
                    onSubmit={(e: FormEvent) => {
                      e.preventDefault();
                      if (!envKey.trim()) return;
                      void run("env", () => setEnvVar(sel.id, envKey, envVal), "Variable saved").then(() => {
                        setEnvKey("");
                        setEnvVal("");
                      });
                    }}
                  >
                    <label htmlFor="env-k" className="sr-only">
                      Variable name
                    </label>
                    <input id="env-k" className="cx-field h-11 font-mono text-sm" placeholder="DISCORD_TOKEN" value={envKey} onChange={(e) => setEnvKey(e.target.value)} maxLength={60} autoComplete="off" />
                    <label htmlFor="env-v" className="sr-only">
                      Variable value
                    </label>
                    <input id="env-v" type="password" className="cx-field h-11 font-mono text-sm" placeholder="value" value={envVal} onChange={(e) => setEnvVal(e.target.value)} maxLength={300} autoComplete="off" />
                    <Button type="submit" variant="secondary">
                      Save
                    </Button>
                  </form>
                  <p className="mt-3 text-xs text-muted-foreground">Demo only — do not paste a real bot token into this preview.</p>
                </TabsContent>
              </Tabs>
            </section>
          )}
        </div>
      </div>
    </Shell>
  );
}
