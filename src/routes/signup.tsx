import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/site/auth-form";
import { Shell } from "@/components/site/shell";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — CXDENAZ" },
      { name: "description", content: "Create a CXDENAZ account with email, Discord or GitHub and deploy your first bot." },
      { property: "og:title", content: "Sign up — CXDENAZ" },
      { property: "og:description", content: "Create a CXDENAZ account with email, Discord or GitHub and deploy your first bot." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Shell>
      <AuthForm mode="signup" />
    </Shell>
  );
}
