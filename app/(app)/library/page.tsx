import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { premiumContent } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { ContentCard } from "@/components/content-card";

export const metadata = { title: "Library — LifeBalance" };

async function LibraryContent() {
  const identity = await requireUser();
  const rows = await withUser(identity.user.id, (tx) =>
    tx
      .select({ id: premiumContent.id, title: premiumContent.title })
      .from(premiumContent)
      .where(eq(premiumContent.published, true))
      .orderBy(desc(premiumContent.createdAt)),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Premium library</h1>
        <p className="mt-1 text-muted">
          Licensed guides. Every open is checked against your entitlement and recorded.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <ContentCard
            key={row.id}
            id={row.id}
            title={row.title}
            viewerLabel={identity.user.name ?? identity.user.email ?? "Reader"}
          />
        ))}
        {rows.length === 0 && (
          <p className="card p-6 text-sm text-muted">No guides have been published yet.</p>
        )}
      </div>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading library…</div>}>
      <LibraryContent />
    </Suspense>
  );
}
