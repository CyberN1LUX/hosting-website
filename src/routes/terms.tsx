import { createFileRoute } from "@tanstack/react-router";

import { DemoChip, Shell } from "@/components/site/shell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — CXDENAZ" },
      { name: "description", content: "Draft terms of service for CXDENAZ bot hosting." },
      { property: "og:title", content: "Terms of Service — CXDENAZ" },
      { property: "og:description", content: "Draft terms of service for CXDENAZ bot hosting." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Shell>
      <article className="cx-in max-w-3xl py-[clamp(40px,8vw,96px)]">
        <p className="cx-label">Legal</p>
        <h1 className="cx-h2 mt-3">Terms of Service</h1>
        <DemoChip className="mt-5">Draft · not final legal text</DemoChip>
        <p className="mt-6 text-soft">These terms will describe what you may host on CXDENAZ, how plans and renewals work, and what happens when a server breaks the rules.</p>
        <p className="mt-4 text-soft">This page is a placeholder in the preview. The final wording will be added before CXDENAZ opens to the public.</p>
      </article>
    </Shell>
  );
}
