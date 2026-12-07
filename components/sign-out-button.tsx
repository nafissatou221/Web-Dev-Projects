"use client";

import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => signOut())}
      className={`btn btn-secondary ${pending ? "is-busy" : ""}`}
    >
      <svg className="btn-icon size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5" />
        <path d="M21 12H9" />
      </svg>
      <span className="btn-text">{pending ? "Signing out" : "Sign out"}</span>
    </button>
  );
}
