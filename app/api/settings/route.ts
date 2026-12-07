import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { userProfiles } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest } from "@/lib/http";
import { settingsSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const parsed = settingsSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();

    await withUser(identity.user.id, (tx) =>
      tx
        .update(userProfiles)
        .set({ currency: parsed.data.currency, theme: parsed.data.theme })
        .where(eq(userProfiles.userId, identity.user.id)),
    );
    return Response.json({ ok: true });
  });
}
