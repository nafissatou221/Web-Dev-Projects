"use client";

import { useTransition } from "react";
import { signInDemo } from "@/app/auth/sign-in/actions";
import { DEMO_ACCOUNTS, type DemoKind } from "@/lib/demo";

export function DemoAccounts() {
  const [pending, startTransition] = useTransition();
  const kinds: DemoKind[] = ["member", "admin"];

  return (
    <div>
      <div className="lp-demo-rule">Demo accounts</div>
      {kinds.map((kind) => {
        const account = DEMO_ACCOUNTS[kind];
        return (
          <button
            key={kind}
            type="button"
            disabled={pending}
            className="lp-demo"
            onClick={() => startTransition(() => signInDemo(kind))}
          >
            <span>
              <strong>{account.label}</strong>
              <small>{account.detail}</small>
            </span>
            <span aria-hidden="true">›</span>
          </button>
        );
      })}
    </div>
  );
}
