import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { Sidebar } from "@/components/sidebar";
import { getIdentity } from "@/lib/auth/rbac";

async function AppShell({ children }: { children: ReactNode }) {
  const identity = await getIdentity();
  if (!identity) redirect("/auth/sign-in");

  return (
    <ThemeProvider initial={identity.profile.theme}>
      <Sidebar
        isAdmin={identity.role === "admin"}
        userName={identity.user.name ?? identity.user.email ?? "Member"}
      >
        {children}
      </Sidebar>
    </ThemeProvider>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-muted">Loading your workspace…</div>}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
