import { Archive, FolderOpen, GitBranch, KeyRound, RotateCw, Terminal, type LucideIcon } from "lucide-react";

import { SectionHead } from "../shell";

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: FolderOpen, title: "File manager", text: "Browse, upload, rename and edit your bot's files in the browser. No FTP client needed." },
  { icon: Terminal, title: "Live console", text: "Watch the log as it is written and type commands straight into the running process." },
  { icon: KeyRound, title: "Environment variables", text: "Keep bot tokens out of your code. Set DISCORD_TOKEN or TELEGRAM_TOKEN once per server." },
  { icon: RotateCw, title: "Auto-restart", text: "If the process exits, it is started again and the reason stays in the console." },
  { icon: Archive, title: "Backups", text: "Snapshot your files before a risky change and roll back when it goes wrong." },
  { icon: GitBranch, title: "GitHub or ZIP deploy", text: "Connect a repository or drop a ZIP. Dependencies install from package.json or requirements.txt." },
];

export function Features() {
  return (
    <section id="features" className="cx-sec cx-in">
      <SectionHead label="Features" title="The boring parts, handled.">
        Everything you need to run a bot, in one dashboard.
      </SectionHead>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <article key={f.title} className="cx-card cx-card-hover bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-full bg-accent text-primary">
                <f.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="cx-label text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="mt-5 font-display text-lg font-extrabold tracking-tight">{f.title}</h3>
            <p className="mt-2 text-sm text-soft">{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
