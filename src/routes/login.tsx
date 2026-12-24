import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/site/auth-form";
import { Shell } from "@/components/site/shell";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — CXDENAZ" },
      { name: "description", content: "Log in to CXDENAZ with email, Discord or GitHub and manage your bot servers." },
      { property: "og:title", content: "Log in — CXDENAZ" },
      { property: "og:description", content: "Log in to CXDENAZ with email, Discord or GitHub and manage your bot servers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Shell>
      <AuthForm mode="login" />
    </Shell>
  );
}
