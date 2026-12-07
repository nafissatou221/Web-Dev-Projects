import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { tasks } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { TaskManager } from "@/components/task-manager";

export const metadata = { title: "Tasks — LifeBalance" };

async function TasksContent() {
  const identity = await requireUser();
  const rows = await withUser(identity.user.id, (tx) =>
    tx.select().from(tasks).orderBy(desc(tasks.createdAt)),
  );
  const items = rows.map((row) => ({
    id: row.id,
    text: row.text,
    completed: row.completed,
  }));
  return <TaskManager initialTasks={items} />;
}

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading tasks…</div>}>
      <TasksContent />
    </Suspense>
  );
}
