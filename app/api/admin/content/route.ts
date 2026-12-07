import { requireAdmin } from "@/lib/auth/rbac";
import { premiumContent } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest } from "@/lib/http";
import { contentCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  return apiRoute(async () => {
    const identity = await requireAdmin();
    const parsed = contentCreateSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();

    const created = await withUser(identity.user.id, (tx) =>
      tx
        .insert(premiumContent)
        .values(parsed.data)
        .onConflictDoNothing()
        .returning(),
    );
    if (!created.length) throw badRequest();

    return Response.json({ content: created[0] }, { status: 201 });
  });
}
