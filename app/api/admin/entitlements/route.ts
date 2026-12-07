import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/rbac";
import { entitlements } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest } from "@/lib/http";
import { entitlementGrantSchema } from "@/lib/validation";

export async function GET() {
  return apiRoute(async () => {
    const identity = await requireAdmin();
    const rows = await withUser(identity.user.id, (tx) =>
      tx.select().from(entitlements).orderBy(desc(entitlements.createdAt)),
    );
    return Response.json({ entitlements: rows });
  });
}

export async function POST(request: Request) {
  return apiRoute(async () => {
    const identity = await requireAdmin();
    const parsed = entitlementGrantSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();
    const { userId, contentId, expiresAt } = parsed.data;

    const created = await withUser(identity.user.id, (tx) =>
      tx
        .insert(entitlements)
        .values({
          userId,
          contentId,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          grantedBy: identity.user.id,
        })
        .returning(),
    );
    return Response.json({ entitlement: created[0] }, { status: 201 });
  });
}
