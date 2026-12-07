import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { tasks } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest, notFound } from "@/lib/http";
import { taskUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const { id } = await params;
    const parsed = taskUpdateSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();

    const updated = await withUser(identity.user.id, (tx) =>
      tx
        .update(tasks)
        .set({ completed: parsed.data.completed })
        .where(and(eq(tasks.id, id), eq(tasks.userId, identity.user.id)))
        .returning(),
    );
    if (!updated.length) throw notFound();
    return Response.json({
      task: { id: updated[0].id, text: updated[0].text, completed: updated[0].completed },
    });
  });
}
