import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Nav } from "@/components/nav";
import { signOut } from "@/app/auth/actions";
import { getIdentity } from "@/lib/auth/rbac";

async function AppShell({ children }: { children: ReactNode }) {
  const identity = await getIdentity();
  if (!identity) redirect("/auth/sign-in");

  return (
    <div data-theme={identity.profile.theme} className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-bold text-white">
              L
            </span>
            LifeBalance
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted sm:block">
              {identity.user.name ?? identity.user.email}
            </span>
            {identity.role === "admin" && (
              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                Admin
              </span>
            )}
            <form action={signOut}>
              <button type="submit" className="btn btn-secondary text-sm">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <Nav isAdmin={identity.role === "admin"} />
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-muted">Loading your workspace…</div>}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
