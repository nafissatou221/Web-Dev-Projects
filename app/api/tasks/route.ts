import { desc } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { tasks } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest } from "@/lib/http";
import { taskCreateSchema } from "@/lib/validation";

export async function GET() {
  return apiRoute(async () => {
    const identity = await requireUser();
    const rows = await withUser(identity.user.id, (tx) =>
      tx.select().from(tasks).orderBy(desc(tasks.createdAt)),
    );
    return Response.json({
      tasks: rows.map((row) => ({ id: row.id, text: row.text, completed: row.completed })),
    });
  });
}

export async function POST(request: Request) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const parsed = taskCreateSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();

    const created = await withUser(identity.user.id, (tx) =>
      tx
        .insert(tasks)
        .values({ userId: identity.user.id, text: parsed.data.text })
        .returning(),
    );
    const row = created[0];
    return Response.json(
      { task: { id: row.id, text: row.text, completed: row.completed } },
      { status: 201 },
    );
  });
}

export async function DELETE() {
  return apiRoute(async () => {
    const identity = await requireUser();
    await withUser(identity.user.id, (tx) => tx.delete(tasks));
    return Response.json({ ok: true });
  });
}
