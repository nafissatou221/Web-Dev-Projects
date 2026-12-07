"use client";

import { useTransition } from "react";
import { signInDemo } from "@/app/auth/sign-in/actions";
import { DEMO_ACCOUNTS, type DemoKind } from "@/lib/demo";

export function DemoAccounts() {
  const [pending, startTransition] = useTransition();
  const kinds: DemoKind[] = ["member", "admin"];

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Demo accounts</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <div className="space-y-2">
        {kinds.map((kind) => {
          const account = DEMO_ACCOUNTS[kind];
          return (
            <button
              key={kind}
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => signInDemo(kind))}
              className="btn btn-secondary w-full justify-between disabled:opacity-50"
            >
              <span className="text-left">
                <span className="block text-sm font-semibold">{account.label}</span>
                <span className="block text-xs text-[var(--muted)]">{account.detail}</span>
              </span>
              <svg className="btn-icon size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
