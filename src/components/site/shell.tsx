import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/api";
import { PALETTES, PALETTE_ORDER } from "@/lib/bubbles";
import { cn } from "@/lib/utils";
import { BubblesCanvas } from "./bubbles-canvas";
import { LogoMark, Wordmark } from "./logo";
import { useTheme } from "./theme";

const SECTIONS = [
  { hash: "features", label: "Features" },
  { hash: "pricing", label: "Pricing" },
  { hash: "status", label: "Status" },
] as const;

function PaletteSwatches({ className }: { className?: string }) {
  const { palette, setPalette } = useTheme();
  return (
    <div className={cn("flex items-center gap-1.5", className)} role="group" aria-label="Colour palette">
      {PALETTE_ORDER.map((p) => (
        <button
          key={p}
          type="button"
          aria-label={`${PALETTES[p].name} palette`}
          aria-pressed={palette === p}
          title={PALETTES[p].name}
          onClick={() => setPalette(p)}
          className={cn(
            "size-5 cursor-pointer rounded-full border-2 border-background transition-transform hover:scale-110",
            palette === p ? "ring-2 ring-foreground" : "ring-1 ring-line-strong",
          )}
          style={{ backgroundColor: PALETTES[p].swatch }}
        />
      ))}
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(getSession() !== null);
  }, []);
  const close = () => setOpen(false);

  const links = (
    <>
      {SECTIONS.map((s) => (
        <Link key={s.hash} to="/" hash={s.hash} className="cx-navlink" activeOptions={{ includeHash: true }} onClick={close}>
          {s.label}
        </Link>
      ))}
      <Link to="/docs" className="cx-navlink" onClick={close}>
        Docs
      </Link>
    </>
  );

  return (
    <header className="cx-nav">
      <div className="cx-in flex h-16 items-center gap-3">
        <Link to="/" className="cx-brand flex items-center gap-2 text-primary" aria-label="CXDENAZ home">
          <LogoMark size={34} follow />
          <Wordmark className="text-lg text-foreground" />
        </Link>
        <nav className="ml-4 hidden items-center lg:flex" aria-label="Main">
          {links}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <PaletteSwatches className="hidden sm:flex" />
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
            {signedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Login</Link>}
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link to="/new">Deploy Bot</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <div className="cx-in flex flex-col gap-1 border-t pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links}
            <Link to={signedIn ? "/dashboard" : "/login"} className="cx-navlink" onClick={close}>
              {signedIn ? "Dashboard" : "Login"}
            </Link>
          </nav>
          <div className="mt-3 flex items-center justify-between gap-3 px-3">
            <PaletteSwatches />
            <Button asChild size="sm">
              <Link to="/new" onClick={close}>
                Deploy Bot
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { colors, reduced } = useTheme();
  return (
    <footer className="mt-auto">
      <div className="relative h-[clamp(150px,22vw,260px)] overflow-hidden">
        <BubblesCanvas seed={9041} colors={colors} reduced={reduced} density={1.3} scale={0.7} mask={{ kind: "logo", cx: 0.5, cy: 0.5, size: 0.78 }} />
      </div>
      <div className="cx-in flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <LogoMark size={26} />
            <Wordmark className="text-foreground" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Deploy once. Stay online.</p>
        </div>
        <nav className="flex flex-wrap gap-x-1 gap-y-1" aria-label="Footer">
          <Link to="/terms" className="cx-navlink">
            Terms
          </Link>
          <Link to="/privacy" className="cx-navlink">
            Privacy
          </Link>
          <Link to="/docs" className="cx-navlink">
            Docs
          </Link>
          <a href="https://discord.com" target="_blank" rel="noreferrer" className="cx-navlink" title="Community invite link not set yet">
            Discord
          </a>
          <a href="https://telegram.org" target="_blank" rel="noreferrer" className="cx-navlink" title="Channel link not set yet">
            Telegram
          </a>
        </nav>
      </div>
      <div className="cx-in pb-6">
        <p className="cx-label text-muted-foreground">Preview build · sample data is demo only</p>
      </div>
    </footer>
  );
}

/** The poster frame, nav and footer every page sits in. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="cx-frame">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <Nav />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

/** Small "this is sample data" marker. */
export function DemoChip({ children = "Demo data", className }: { children?: ReactNode; className?: string }) {
  return <span className={cn("cx-chip text-warn", className)}>{children}</span>;
}

export function SectionHead({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="cx-label">{label}</p>
      <h2 className="cx-h2 mt-3">{title}</h2>
      {children && <p className="mt-4 text-soft">{children}</p>}
    </div>
  );
}
