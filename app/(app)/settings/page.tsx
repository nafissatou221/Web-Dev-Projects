import { Suspense } from "react";
import { requireUser } from "@/lib/auth/rbac";
import { SettingsForm } from "@/components/settings-form";

export const metadata = { title: "Settings — LifeBalance" };

async function SettingsContent() {
  const identity = await requireUser();
  return (
    <SettingsForm
      currency={identity.profile.currency}
      theme={identity.profile.theme}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading settings…</div>}>
      <SettingsContent />
    </Suspense>
  );
}
