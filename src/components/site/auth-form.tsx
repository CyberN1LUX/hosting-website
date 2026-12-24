import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { signInWithGoogle } from "@/lib/api";
import { LogoMark } from "./logo";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  const google = async () => {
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
        <div className="text-primary">
          <LogoMark size={40} follow />
        </div>
        <h1 className="cx-h2 mt-6 text-[clamp(30px,6vw,44px)]">{signup ? "Create your account." : "Welcome back."}</h1>
        <p className="mt-3 text-sm text-soft">{signup ? "One account for every bot you host." : "Log in to manage your servers."}</p>

        <div className="mt-7 grid">
          <button type="button" className="cx-google" disabled={busy} onClick={() => void google()}>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            {signup ? "Sign up with Google" : "Sign in with Google"}
          </button>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          {signup ? "Already have an account? " : "New here? "}
          <Link to={signup ? "/login" : "/signup"} className="font-semibold text-primary underline-offset-4 hover:underline">
            {signup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
