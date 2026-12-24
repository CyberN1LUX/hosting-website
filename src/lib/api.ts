// CXDENAZ data layer.
// Every call the UI makes goes through this file. Today it answers from mock
// data kept in memory; to connect a real backend, replace the bodies of the
// exported async functions and keep their signatures.
import { hashStr } from "@/lib/bubbles";

export type ServiceType = "discord" | "telegram" | "web" | "minecraft";
export type PlanId = "free" | "starter" | "pro";
export type ServerStatus = "online" | "offline";
export type ServerAction = "start" | "stop" | "restart";

export interface Plan {
  id: PlanId;
  name: string;
  /** Placeholder price in rupees per month. Not a real offer yet. */
  priceInr: number;
  ramMb: number;
  cpuPct: number;
  storageGb: number;
  blurb: string;
  perks: string[];
  featured?: boolean;
}

export interface Service {
  type: ServiceType;
  code: string;
  title: string;
  summary: string;
  runtimes: string[];
  features: string[];
  detail: string;
}

export interface Region {
  id: string;
  name: string;
  /** 0–1, demo value. */
  health: number;
  state: "operational" | "degraded";
  note: string;
}

export interface ServiceHealth {
  name: string;
  state: "operational" | "degraded";
}

export interface EnvVar {
  key: string;
  value: string;
}

export interface FileEntry {
  name: string;
  kind: "file" | "folder";
  size: string;
}

export interface Server {
  id: string;
  name: string;
  type: ServiceType;
  runtime: string;
  plan: PlanId;
  status: ServerStatus;
  region: string;
  ramUsedMb: number;
  cpuUsedPct: number;
  /** Free servers must be renewed; null for paid plans. */
  expiresInDays: number | null;
  env: EnvVar[];
  files: FileEntry[];
  logs: string[];
}

export interface Session {
  name: string;
  email: string;
  provider: "google";
  /** Photo from the saved profile, when there is one. */
  avatarUrl?: string;
}

export interface NewServerInput {
  name: string;
  type: ServiceType;
  runtime: string;
  plan: PlanId;
  files: string[];
}

/** Days a free server runs before it needs a renew click. Placeholder value. */
export const FREE_RENEW_DAYS = 7;

/* ------------------------------------------------------------ mock data */

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    priceInr: 0,
    ramMb: 256,
    cpuPct: 25,
    storageGb: 1,
    blurb: "One small bot, renewed by hand.",
    perks: ["1 server", `Renew every ${FREE_RENEW_DAYS} days`, "Live console", "ZIP deploy"],
  },
  {
    id: "starter",
    name: "Starter",
    priceInr: 99,
    ramMb: 1024,
    cpuPct: 100,
    storageGb: 5,
    blurb: "For a bot people rely on.",
    perks: ["3 servers", "No renew clicks", "Auto-restart", "GitHub deploy", "Daily backups"],
    featured: true,
  },
  {
    id: "pro",
    name: "Pro",
    priceInr: 299,
    ramMb: 4096,
    cpuPct: 200,
    storageGb: 20,
    blurb: "Bigger bots, web apps and Minecraft.",
    perks: ["10 servers", "Everything in Starter", "Minecraft servers", "Backups on demand"],
  },
];

const SERVICES: Service[] = [
  {
    type: "discord",
    code: "#01",
    title: "Discord bots",
    summary: "Slash commands, music queues, moderation — kept running while you sleep.",
    runtimes: ["Node.js", "Python"],
    features: ["Token stored as an environment variable", "Restarts if the process exits", "Live console for logs"],
    detail:
      "Upload your project or point us at a repository. We install the dependencies listed in package.json or requirements.txt, run your start command and keep the process up.",
  },
  {
    type: "telegram",
    code: "#02",
    title: "Telegram bots",
    summary: "Long polling or webhooks, your choice. One command to go live.",
    runtimes: ["Python", "Node.js"],
    features: ["Bot token kept out of your code", "Public URL for webhooks", "Console and file manager"],
    detail:
      "Polling bots work out of the box. For webhooks, your server gets a public address you can hand to Telegram's setWebhook call.",
  },
  {
    type: "web",
    code: "#03",
    title: "Web apps & APIs",
    summary: "Flask, FastAPI, Express — a small API beside your bot or on its own.",
    runtimes: ["Python", "Node.js"],
    features: ["Listens on the port we give you", "Environment variables per server", "Deploy from GitHub or ZIP"],
    detail:
      "Read the PORT environment variable, bind to it, and the app is reachable. Useful for dashboards, webhooks and status pages for your bot.",
  },
  {
    type: "minecraft",
    code: "#04",
    title: "Minecraft servers",
    summary: "A world for your community, managed from the same dashboard.",
    runtimes: ["Java (Paper)", "Java (Vanilla)"],
    features: ["Console with command input", "World backups", "Edit server.properties in the browser"],
    detail:
      "Pick a server type and version, accept the EULA, and start. Minecraft needs more memory than a bot, so it sits on the larger plans.",
  },
];

const REGIONS: Region[] = [
  { id: "bom", name: "Mumbai", health: 1, state: "operational", note: "All nodes answering." },
  { id: "sin", name: "Singapore", health: 1, state: "operational", note: "All nodes answering." },
  { id: "fra", name: "Frankfurt", health: 0.75, state: "degraded", note: "One node draining for maintenance." },
];

const SERVICE_HEALTH: ServiceHealth[] = [
  { name: "Dashboard", state: "operational" },
  { name: "Deploy pipeline", state: "operational" },
  { name: "Live console", state: "operational" },
  { name: "File manager", state: "operational" },
  { name: "Backups", state: "degraded" },
];

function seedServers(): Server[] {
  return [
    {
      id: "CX-7A41",
      name: "moderator-bot",
      type: "discord",
      runtime: "Node.js",
      plan: "starter",
      status: "online",
      region: "Mumbai",
      ramUsedMb: 312,
      cpuUsedPct: 14,
      expiresInDays: null,
      env: [
        { key: "DISCORD_TOKEN", value: "demo-token-not-real" },
        { key: "GUILD_ID", value: "000000000000000000" },
      ],
      files: [
        { name: "src", kind: "folder", size: "—" },
        { name: "index.js", kind: "file", size: "2.1 KB" },
        { name: "package.json", kind: "file", size: "412 B" },
        { name: ".env.example", kind: "file", size: "64 B" },
      ],
      logs: ["> node index.js", "Loaded 12 slash commands", "Logged in as moderator-bot", "Ready."],
    },
    {
      id: "CX-2F09",
      name: "reminder-bot",
      type: "telegram",
      runtime: "Python",
      plan: "free",
      status: "online",
      region: "Singapore",
      ramUsedMb: 96,
      cpuUsedPct: 6,
      expiresInDays: 2,
      env: [{ key: "TELEGRAM_TOKEN", value: "demo-token-not-real" }],
      files: [
        { name: "bot.py", kind: "file", size: "1.4 KB" },
        { name: "requirements.txt", kind: "file", size: "28 B" },
      ],
      logs: ["> python bot.py", "Application started", "Polling for updates…"],
    },
    {
      id: "CX-C3D8",
      name: "survival-world",
      type: "minecraft",
      runtime: "Java (Paper)",
      plan: "pro",
      status: "offline",
      region: "Mumbai",
      ramUsedMb: 0,
      cpuUsedPct: 0,
      expiresInDays: null,
      env: [{ key: "EULA", value: "true" }],
      files: [
        { name: "world", kind: "folder", size: "—" },
        { name: "plugins", kind: "folder", size: "—" },
        { name: "server.properties", kind: "file", size: "1.2 KB" },
      ],
      logs: ["Server stopped."],
    },
  ];
}

let servers: Server[] = seedServers();

const SESSION_KEY = "cx-session";
const wait = (ms = 250) => new Promise<void>((r) => setTimeout(r, ms));
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/* ---------------------------------------------------------- pure helpers */

export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
}

/** A stable server ID for a bot name + email, so the preview card never flickers. */
export function serverIdFor(botName: string, email: string): string {
  const h = hashStr(botName.trim().toLowerCase() + "|" + email.trim().toLowerCase());
  return "CX-" + (h % 0x10000).toString(16).toUpperCase().padStart(4, "0");
}

export function formatInr(amount: number): string {
  return amount === 0 ? "₹0" : "₹" + amount.toLocaleString("en-IN");
}

export function formatRam(mb: number): string {
  return mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`;
}

export function planById(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? (PLANS[0] as Plan);
}

/** Only free servers expire, so only they can be renewed. */
export function canRenew(server: Pick<Server, "plan">): boolean {
  return server.plan === "free";
}

export function applyAction(server: Server, action: ServerAction): Server {
  const next = clone(server);
  const plan = planById(server.plan);
  if (action === "stop") {
    next.status = "offline";
    next.ramUsedMb = 0;
    next.cpuUsedPct = 0;
    next.logs.push("Stop requested", "Server stopped.");
    return next;
  }
  next.status = "online";
  next.ramUsedMb = Math.round(plan.ramMb * 0.3);
  next.cpuUsedPct = 8;
  next.logs.push(action === "restart" ? "Restart requested" : "Start requested", "Installing dependencies… done", "Process started", "Bot is online.");
  return next;
}

/* -------------------------------------------------------------- catalog */

export async function listPlans(): Promise<Plan[]> {
  return clone(PLANS);
}
export function getPlans(): Plan[] {
  return PLANS;
}
export function getServices(): Service[] {
  return SERVICES;
}
export async function getStatus(): Promise<{ regions: Region[]; services: ServiceHealth[] }> {
  return { regions: clone(REGIONS), services: clone(SERVICE_HEALTH) };
}
export function getStatusSnapshot(): { regions: Region[]; services: ServiceHealth[] } {
  return { regions: REGIONS, services: SERVICE_HEALTH };
}

/* -------------------------------------------------------------- servers */

export async function listServers(): Promise<Server[]> {
  await wait(120);
  return clone(servers);
}

function update(id: string, fn: (s: Server) => Server): Server {
  const cur = servers.find((s) => s.id === id);
  if (!cur) throw new Error("Server not found");
  const next = fn(cur);
  servers = servers.map((s) => (s.id === id ? next : s));
  return clone(next);
}

export async function serverAction(id: string, action: ServerAction): Promise<Server> {
  await wait(500);
  return update(id, (s) => applyAction(s, action));
}

export async function renewServer(id: string): Promise<Server> {
  await wait();
  return update(id, (s) => {
    if (!canRenew(s)) throw new Error("Only free servers need renewing");
    return { ...clone(s), expiresInDays: FREE_RENEW_DAYS, logs: [...s.logs, `Renewed for ${FREE_RENEW_DAYS} days`] };
  });
}

export async function setEnvVar(id: string, key: string, value: string): Promise<Server> {
  await wait(150);
  const k = key.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  if (!k) throw new Error("Variable name is required");
  return update(id, (s) => ({ ...clone(s), env: [...s.env.filter((e) => e.key !== k), { key: k, value }] }));
}

export async function deleteEnvVar(id: string, key: string): Promise<Server> {
  await wait(150);
  return update(id, (s) => ({ ...clone(s), env: s.env.filter((e) => e.key !== key) }));
}

export async function sendCommand(id: string, command: string): Promise<Server> {
  await wait(120);
  return update(id, (s) => ({
    ...clone(s),
    logs: [...s.logs, "> " + command, s.status === "online" ? "command received" : "Server is offline. Start it first."],
  }));
}

export async function createServer(input: NewServerInput): Promise<Server> {
  await wait(600);
  const name = input.name.trim() || "my-bot";
  let id = serverIdFor(name, String(servers.length));
  while (servers.some((s) => s.id === id)) id = serverIdFor(name + id, String(servers.length));
  const tokenKey = input.type === "discord" ? "DISCORD_TOKEN" : input.type === "telegram" ? "TELEGRAM_TOKEN" : input.type === "minecraft" ? "EULA" : "PORT";
  const server: Server = {
    id,
    name,
    type: input.type,
    runtime: input.runtime,
    plan: input.plan,
    status: "online",
    region: "Mumbai",
    ramUsedMb: Math.round(planById(input.plan).ramMb * 0.25),
    cpuUsedPct: 7,
    expiresInDays: input.plan === "free" ? FREE_RENEW_DAYS : null,
    env: [{ key: tokenKey, value: "" }],
    files: input.files.map((f) => ({ name: f, kind: "file" as const, size: "—" })),
    logs: [`Uploading ${input.files.length} file(s)… done`, "Installing dependencies… done", "Process started", "Bot is online."],
  };
  servers = [server, ...servers];
  return clone(server);
}

/* ----------------------------------------------------------------- auth */
// Sign-in is Google only (Lovable Cloud accounts, one saved profile per user).
// A small note in this browser mirrors the signed-in account so pages can read it at once.
// The backend client is imported on demand so pages and tests that never sign in don't load it.

const SESSION_EVENT = "cx-session-change";
const AFTER_AUTH_KEY = "cx-after-auth";

function writeSession(session: Session | null): void {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // storage unavailable: the session lasts for this page only
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

/** Runs `fn` whenever someone signs in or out. Returns the unsubscribe. */
export function onSessionChange(fn: () => void): () => void {
  window.addEventListener(SESSION_EVENT, fn);
  return () => window.removeEventListener(SESSION_EVENT, fn);
}

/** Only same-site paths may be used as the page to open after sign-in. */
export function safeAfterAuthPath(path: unknown): "/dashboard" | "/new" | null {
  return path === "/dashboard" || path === "/new" ? path : null;
}

/**
 * Starts Google sign-in. Resolves "redirected" when the browser is leaving for Google,
 * or "signed-in" when the account is already connected (the editor preview does this in a popup).
 */
export async function signInWithGoogle(after: "/dashboard" | "/new"): Promise<"redirected" | "signed-in"> {
  try {
    window.sessionStorage.setItem(AFTER_AUTH_KEY, after);
  } catch {
    // without storage the visitor lands on the home page after Google
  }
  const { lovable } = await import("@/integrations/lovable/index");
  const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
  if (result.error) throw new Error("Google sign-in did not finish. Please try again.");
  return result.redirected ? "redirected" : "signed-in";
}

/** The page chosen before leaving for Google; read once. */
export function takeAfterAuthPath(): "/dashboard" | "/new" | null {
  try {
    const path = safeAfterAuthPath(window.sessionStorage.getItem(AFTER_AUTH_KEY));
    window.sessionStorage.removeItem(AFTER_AUTH_KEY);
    return path;
  } catch {
    return null;
  }
}

/**
 * Keeps the browser's session note in step with the real account. Call once, from the root.
 * `onSignedIn` runs after a fresh Google sign-in.
 */
export function startAuthSync(onSignedIn: () => void): () => void {
  let stopped = false;
  let unsubscribe = () => {};
  void import("@/integrations/supabase/client").then(({ supabase }) => {
    if (stopped) return;
    const { data } = supabase.auth.onAuthStateChange((event, auth) => {
      if (event === "SIGNED_OUT") {
        writeSession(null);
        return;
      }
      if (event !== "SIGNED_IN" && event !== "INITIAL_SESSION" && event !== "USER_UPDATED") return;
      const user = auth?.user;
      if (!user) return;
      // a reload with the same account is not a new sign-in
      const fresh = getSession()?.email !== user.email;
      // never await the backend inside this callback: it holds the auth lock
      setTimeout(() => {
        void supabase
          .from("profiles")
          .select("display_name, avatar_url, email")
          .eq("id", user.id)
          .maybeSingle()
          .then(({ data: profile }) => {
            if (stopped) return;
            const email = profile?.email ?? user.email ?? "";
            const session: Session = { name: profile?.display_name || email.split("@")[0] || "Google user", email, provider: "google" };
            if (profile?.avatar_url) session.avatarUrl = profile.avatar_url;
            writeSession(session);
            if (fresh) onSignedIn();
          });
      }, 0);
    });
    unsubscribe = () => data.subscription.unsubscribe();
  });
  return () => {
    stopped = true;
    unsubscribe();
  };
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    const note = raw ? (JSON.parse(raw) as Partial<Session>) : null;
    // notes left by the old demo sign-in are not accounts
    return note?.provider === "google" && typeof note.email === "string" && typeof note.name === "string" ? (note as Session) : null;
  } catch {
    return null;
  }
}

export async function signOut(): Promise<void> {
  writeSession(null);
  const { supabase } = await import("@/integrations/supabase/client");
  await supabase.auth.signOut();
}

/* ---------------------------------------- choice made before signing in */
// The home page lets a visitor pick a plan and bot name first; it is kept for this tab
// while they sign in with Google and handed to the new-server steps afterwards.

const CHOICE_KEY = "cx-new-server-choice";

export function rememberNewServerChoice(choice: { plan: PlanId; name: string }): void {
  try {
    window.sessionStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // without storage the steps start from their defaults
  }
}

/** The remembered choice, read once. */
export function takeNewServerChoice(): { plan?: PlanId; name?: string } {
  try {
    const raw = window.sessionStorage.getItem(CHOICE_KEY);
    window.sessionStorage.removeItem(CHOICE_KEY);
    const v = raw ? (JSON.parse(raw) as { plan?: unknown; name?: unknown }) : null;
    const out: { plan?: PlanId; name?: string } = {};
    if (v?.plan === "free" || v?.plan === "starter" || v?.plan === "pro") out.plan = v.plan;
    if (typeof v?.name === "string" && v.name.trim()) out.name = v.name.trim().slice(0, 28);
    return out;
  } catch {
    return {};
  }
}
