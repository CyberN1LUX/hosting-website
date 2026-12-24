import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { DeployTerminal } from "@/components/site/home/deploy-terminal";
import { Faq } from "@/components/site/home/faq";
import { Features } from "@/components/site/home/features";
import { Hero } from "@/components/site/home/hero";
import { Pricing } from "@/components/site/home/pricing";
import { Ribbons } from "@/components/site/home/ribbons";
import { Services } from "@/components/site/home/services";
import { SignupCard } from "@/components/site/home/signup-card";
import { Status } from "@/components/site/home/status";
import { Shell } from "@/components/site/shell";
import type { PlanId } from "@/lib/api";

const TITLE = "CXDENAZ — Bot hosting for Discord and Telegram";
const DESC = "Deploy once. Stay online. Hosting for Discord bots, Telegram bots, Python and Node.js apps and Minecraft servers.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [plan, setPlan] = useState<PlanId>("starter");
  return (
    <Shell>
      <Hero />
      <DeployTerminal />
      <Ribbons />
      <Services />
      <Features />
      <Status />
      <Pricing plan={plan} onPlan={setPlan} />
      <SignupCard plan={plan} />
      <Faq />
    </Shell>
  );
}
