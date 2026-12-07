import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/rbac";
import { accessLogs } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute } from "@/lib/http";

export async function POST() {
  return apiRoute(async () => {
    const identity = await requireAdmin();
    const rows = await withUser(identity.user.id, (tx) =>
      tx.select().from(accessLogs).orderBy(desc(accessLogs.createdAt)).limit(100),
    );
    return Response.json({ logs: rows });
  });
}
