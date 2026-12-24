import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Shell } from "@/components/site/shell";
import { Button } from "@/components/ui/button";

const TITLE = "Docs — Quickstart for Discord and Telegram bots | CXDENAZ";
const DESC = "Step-by-step quickstarts for putting a Discord bot or a Telegram bot online with CXDENAZ.";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Docs,
});

function Code({ children, label }: { children: string; label: string }) {
  return (
    <figure className="my-4 overflow-hidden rounded-2xl border bg-card">
      <figcaption className="cx-label border-b px-4 py-2 text-muted-foreground">{label}</figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-soft" tabIndex={0}>
        {children}
      </pre>
    </figure>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
      <span className="grid size-9 place-items-center rounded-full bg-primary font-mono text-sm font-medium text-primary-foreground">{n}</span>
      <div className="min-w-0 pb-8">
        <h3 className="font-display text-lg font-extrabold tracking-tight">{title}</h3>
        <div className="mt-2 text-sm text-soft">{children}</div>
      </div>
    </li>
  );
}

const DISCORD_JS = `// index.js
const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("ready", () => console.log("Bot is online as " + client.user.tag));

client.on("interactionCreate", async (i) => {
  if (i.isChatInputCommand() && i.commandName === "ping") {
    await i.reply("pong");
  }
});

client.login(process.env.DISCORD_TOKEN);`;

const DISCORD_PKG = `{
  "name": "my-bot",
  "main": "index.js",
  "scripts": { "start": "node index.js" },
  "dependencies": { "discord.js": "^14.0.0" }
}`;

const TG_PY = `# bot.py
import os
from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Hello from CXDENAZ")

app = Application.builder().token(os.environ["TELEGRAM_TOKEN"]).build()
app.add_handler(CommandHandler("start", start))
app.run_polling()`;

function Docs() {
  return (
    <Shell>
      <div className="cx-in grid gap-10 py-[clamp(28px,5vw,64px)] lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="cx-label">Docs</p>
          <nav className="mt-4 flex flex-row gap-1 lg:flex-col" aria-label="On this page">
            <a href="#discord" className="cx-navlink">
              Discord bot
            </a>
            <a href="#telegram" className="cx-navlink">
              Telegram bot
            </a>
          </nav>
        </aside>

        <div className="min-w-0 max-w-3xl">
          <h1 className="cx-h2">Quickstart</h1>
          <p className="mt-4 text-soft">Two short guides. Each takes a bot from a folder on your computer to a process that stays running.</p>

          <section id="discord" className="scroll-mt-24 pt-12">
            <p className="cx-label">#01</p>
            <h2 className="cx-h2 mt-2 text-[clamp(26px,4vw,40px)]">Discord bot (Node.js)</h2>
            <ol className="mt-8">
              <Step n={1} title="Get a bot token">
                In the Discord Developer Portal, create an application, open the Bot tab and copy the token. Invite the bot to your server from the OAuth2 tab.
              </Step>
              <Step n={2} title="Write the bot">
                Read the token from an environment variable instead of pasting it into the code.
                <Code label="index.js">{DISCORD_JS}</Code>
                <Code label="package.json">{DISCORD_PKG}</Code>
              </Step>
              <Step n={3} title="Create a server">
                Choose <strong>Discord bot</strong>, then <strong>Node.js</strong>, then a plan, and upload the folder as a ZIP.
              </Step>
              <Step n={4} title="Add the token and start">
                In the Variables tab add <code className="font-mono text-primary">DISCORD_TOKEN</code>. Press Start. The console should end with “Bot is online”.
              </Step>
            </ol>
          </section>

          <section id="telegram" className="scroll-mt-24 border-t pt-12">
            <p className="cx-label">#02</p>
            <h2 className="cx-h2 mt-2 text-[clamp(26px,4vw,40px)]">Telegram bot (Python)</h2>
            <ol className="mt-8">
              <Step n={1} title="Get a bot token">
                Open a chat with @BotFather in Telegram, send <code className="font-mono text-primary">/newbot</code> and copy the token it gives you.
              </Step>
              <Step n={2} title="Write the bot">
                <Code label="bot.py">{TG_PY}</Code>
                <Code label="requirements.txt">{"python-telegram-bot>=21"}</Code>
              </Step>
              <Step n={3} title="Create a server">
                Choose <strong>Telegram bot</strong>, then <strong>Python</strong>, then a plan, and upload both files.
              </Step>
              <Step n={4} title="Add the token and start">
                Add <code className="font-mono text-primary">TELEGRAM_TOKEN</code> in the Variables tab and press Start. Send <code className="font-mono text-primary">/start</code> to your bot to check it answers.
              </Step>
            </ol>
          </section>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/new">Create a server</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
