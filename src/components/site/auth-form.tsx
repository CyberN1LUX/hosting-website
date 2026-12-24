import { Link, useNavigate } from "@tanstack/react-router";
import { GitBranch, Mail, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { isEmail, signIn, signInWithGoogle, type Session } from "@/lib/api";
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

  const google = async () => {
    setError("");
    setBusy(true);
    try {
      // a fresh sign-in is sent on to the right page by the root listener
      await signInWithGoogle(signup ? "/new" : "/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign-in did not finish. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="cx-in grid place-items-center py-[clamp(40px,8vw,96px)]">
      <div className="cx-card w-full max-w-md bg-card p-7 sm:p-9">
        <div className="flex items-center justify-between text-primary">
          <LogoMark size={40} follow />
        </div>
        <h1 className="cx-h2 mt-6 text-[clamp(30px,6vw,44px)]">{signup ? "Create your account." : "Welcome back."}</h1>
        <p className="mt-3 text-sm text-soft">{signup ? "One account for every bot you host." : "Log in to manage your servers."}</p>

        <div className="mt-7 grid gap-3">
          <button type="button" className="cx-google" disabled={busy} onClick={() => void google()}>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            Continue with Google
          </button>
          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="cx-label text-muted-foreground">Demo options</span>
            <DemoChip>Demo sign-in</DemoChip>
          </div>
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
        <p className="mt-3 text-xs text-muted-foreground">Google sign-in creates a real account. Discord, GitHub and email are demo for now: they open the demo dashboard and do not contact Discord, GitHub or any mail service.</p>
      </div>
    </section>
  );
}
