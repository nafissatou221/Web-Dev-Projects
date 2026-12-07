import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/rbac";
import { accessLogs, entitlements, premiumContent } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { AdminPanel } from "@/components/admin-panel";

export const metadata = { title: "Admin — LifeBalance" };

async function AdminContent() {
  const identity = await requireAdmin();
  const { content, licences, logs } = await withUser(identity.user.id, async (tx) => ({
    content: await tx
      .select({ id: premiumContent.id, title: premiumContent.title, slug: premiumContent.slug, published: premiumContent.published })
      .from(premiumContent)
      .orderBy(desc(premiumContent.createdAt)),
    licences: await tx.select().from(entitlements).orderBy(desc(entitlements.createdAt)).limit(50),
    logs: await tx.select().from(accessLogs).orderBy(desc(accessLogs.createdAt)).limit(50),
  }));

  return (
    <AdminPanel
      content={content.map((c) => ({ id: c.id, title: c.title, slug: c.slug, published: c.published }))}
      licences={licences.map((l) => ({
        id: l.id,
        userId: l.userId,
        contentId: l.contentId,
        expiresAt: l.expiresAt ? l.expiresAt.toISOString() : null,
      }))}
      logs={logs.map((l) => ({
        id: l.id,
        userId: l.userId,
        decision: l.decision,
        reason: l.reason,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading admin…</div>}>
      <AdminContent />
    </Suspense>
  );
}
