import { createFileRoute } from "@tanstack/react-router";

import { DemoChip, Shell } from "@/components/site/shell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — CXDENAZ" },
      { name: "description", content: "Draft privacy policy for CXDENAZ bot hosting." },
      { property: "og:title", content: "Privacy Policy — CXDENAZ" },
      { property: "og:description", content: "Draft privacy policy for CXDENAZ bot hosting." },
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
        <h1 className="cx-h2 mt-3">Privacy Policy</h1>
        <DemoChip className="mt-5">Draft · not final legal text</DemoChip>
        <p className="mt-6 text-soft">This policy will describe which account details CXDENAZ keeps, how bot tokens and files are stored, and how you can ask for your data to be removed.</p>
        <p className="mt-4 text-soft">This page is a placeholder in the preview. The final wording will be added before CXDENAZ opens to the public.</p>
      </article>
    </Shell>
  );
}
