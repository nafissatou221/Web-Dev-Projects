"use client";

import Link from "next/link";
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
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid size-11 place-items-center rounded-xl bg-primary text-lg font-bold text-white">
            L
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isSignUp
              ? "Start organising your tasks and budget."
              : "Sign in to continue to LifeBalance."}
          </p>
        </div>

        <form action={formAction} className="card space-y-4 p-6">
          {isSignUp && (
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">
                Name
              </label>
              <input id="name" name="name" className="input" required placeholder="Your name" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input id="email" name="email" type="email" className="input" required placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input id="password" name="password" type="password" className="input" required minLength={8} placeholder="At least 8 characters" />
          </div>

          {state?.error && (
            <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
              {state.error}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn btn-primary w-full">
            {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        {children}

        <p className="mt-6 text-center text-sm text-muted">
          {isSignUp ? "Already have an account? " : "New to LifeBalance? "}
          <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"} className="font-medium text-primary">
            {isSignUp ? "Sign in" : "Create one"}
          </Link>
        </p>
      </div>
    </main>
  );
}
