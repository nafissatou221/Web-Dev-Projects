import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/rbac";
import { entitlements } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute } from "@/lib/http";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return apiRoute(async () => {
    const identity = await requireAdmin();
    const { id } = await params;
    await withUser(identity.user.id, (tx) =>
      tx.delete(entitlements).where(eq(entitlements.id, id)),
    );
    return Response.json({ ok: true });
  });
}
