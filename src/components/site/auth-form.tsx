import { Link, useNavigate } from "@tanstack/react-router";
import { GitBranch, Mail, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { isEmail, signIn, type Session } from "@/lib/api";
import { LogoMark } from "./logo";
import { DemoChip } from "./shell";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  const go = async (provider: Session["provider"]) => {
    if (provider === "email" && !isEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await signIn({ name, email: provider === "email" ? email : `demo@${provider}.example`, provider });
      toast.success("Signed in to the demo dashboard.");
      await navigate({ to: signup ? "/new" : "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="cx-in grid place-items-center py-[clamp(40px,8vw,96px)]">
      <div className="cx-card w-full max-w-md bg-card p-7 sm:p-9">
        <div className="flex items-center justify-between text-primary">
          <LogoMark size={40} follow />
          <DemoChip>Demo sign-in</DemoChip>
        </div>
        <h1 className="cx-h2 mt-6 text-[clamp(30px,6vw,44px)]">{signup ? "Create your account." : "Welcome back."}</h1>
        <p className="mt-3 text-sm text-soft">{signup ? "One account for every bot you host." : "Log in to manage your servers."}</p>

        <div className="mt-7 grid gap-3">
          <Button variant="secondary" disabled={busy} onClick={() => void go("discord")}>
            <MessageCircle />
            Continue with Discord
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => void go("github")}>
            <GitBranch />
            Continue with GitHub
          </Button>
        </div>
        <div className="my-6 flex items-center gap-3 text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span className="cx-label text-muted-foreground">or email</span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void go("email");
          }}
        >
          {signup && (
            <div>
              <label htmlFor="au-name" className="cx-label mb-2 block">
                Name
              </label>
              <input id="au-name" className="cx-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={60} />
            </div>
          )}
          <div>
            <label htmlFor="au-email" className="cx-label mb-2 block">
              Email
            </label>
            <input
              id="au-email"
              type="email"
              className="cx-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "au-err" : undefined}
            />
            {error && (
              <p id="au-err" role="alert" className="mt-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={busy}>
            <Mail />
            {signup ? "Sign up with email" : "Log in with email"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          {signup ? "Already have an account? " : "New here? "}
          <Link to={signup ? "/login" : "/signup"} className="font-semibold text-primary underline-offset-4 hover:underline">
            {signup ? "Log in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-3 text-xs text-muted-foreground">Preview only: these buttons open the demo dashboard and do not contact Discord, GitHub or any mail service.</p>
      </div>
    </section>
  );
}
