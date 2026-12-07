"use client";

import Link from "next/link";
import "@/app/landing.css";
import { useActionState, type ReactNode } from "react";

type Action = (
  prev: { error: string } | null,
  formData: FormData,
) => Promise<{ error: string } | null>;

export function AuthForm({
  mode,
  action,
  children,
}: {
  mode: "sign-in" | "sign-up";
  action: Action;
  children?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const isSignUp = mode === "sign-up";

  return (
    <div className="lp">
      <nav className="lp-nav">
        <Link href="/" className="lp-brand">LifeBalance</Link>
      </nav>

      <main className="lp-auth">
        <div className="lp-panel">
          <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
          <p className="lp-sub">
            {isSignUp ? "Start organising your tasks and budget." : "Sign in to continue to LifeBalance."}
          </p>

          <form action={formAction}>
            {isSignUp && (
              <div>
                <label htmlFor="name">Name</label>
                <input id="name" name="name" required placeholder="Your name" />
              </div>
            )}
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required minLength={8} placeholder="At least 8 characters" />
            </div>

            {state?.error && <p className="lp-error">{state.error}</p>}

            <button type="submit" disabled={pending} className="lp-btn lp-btn-primary">
              {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
            </button>
          </form>

          {children}

          <p className="lp-switch">
            {isSignUp ? "Already have an account? " : "New to LifeBalance? "}
            <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}>{isSignUp ? "Sign in" : "Create one"}</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
