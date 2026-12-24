import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { BubblesCanvas } from "../bubbles-canvas";
import { useTheme } from "../theme";

export function Hero() {
  const { colors, reduced } = useTheme();
  const [popped, setPopped] = useState(0);
  return (
    <section className="cx-in pb-10 pt-[clamp(28px,5vw,64px)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="cx-label">Bot hosting · Discord · Telegram · Minecraft</p>
        <p className="cx-label text-muted-foreground" aria-live="polite">
          Bots popped: <span className="text-online-ink">{String(popped).padStart(3, "0")}</span>
        </p>
      </div>
      <h1 className="sr-only">CXDENAZ — Deploy once. Stay online.</h1>
      <div className="relative mt-4 aspect-[4.6/1] w-full cursor-pointer select-none" title="Each bubble is a bot. Click one to pop it.">
        <BubblesCanvas
          seed={2233}
          colors={colors}
          reduced={reduced}
          density={2.4}
          scale={0.55}
          mask={{ kind: "text", text: "CXDENAZ", fit: 0.99, baseline: 0.9 }}
          onPop={() => setPopped((n) => n + 1)}
        />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-end">
        <p className="cx-disp text-[clamp(32px,5.4vw,68px)]">
          Deploy once.
          <br />
          <span className="text-primary">Stay online.</span>
        </p>
        <div>
          <p className="max-w-md text-soft">
            Upload your Discord or Telegram bot, add its token, press start. CXDENAZ keeps the process running and gives you a console, a file manager and
            restarts when it falls over. Python, Node.js and Minecraft servers too.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/signup">Deploy free</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/" hash="pricing">
                View plans
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
