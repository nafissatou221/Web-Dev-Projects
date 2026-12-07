import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { tasks, transactions } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { formatMoney } from "@/lib/money";

export const metadata = { title: "Dashboard — LifeBalance" };

async function DashboardContent() {
  const identity = await requireUser();
  const { profile } = identity;

  const data = await withUser(identity.user.id, async (tx) => {
    const taskRows = await tx.select().from(tasks).orderBy(desc(tasks.createdAt));
    const recent = await tx
      .select()
      .from(transactions)
      .orderBy(desc(transactions.createdAt))
      .limit(5);
    return { taskRows, recent };
  });

  const done = data.taskRows.filter((task) => task.completed).length;
  const progress = data.taskRows.length ? Math.round((done / data.taskRows.length) * 100) : 0;
  const balance = profile.incomeXof - profile.expensesXof - profile.savingsXof;

  const cards = [
    { label: "Income", value: profile.incomeXof, tone: "text-success" },
    { label: "Expenses", value: profile.expensesXof, tone: "text-danger" },
    { label: "Savings", value: profile.savingsXof, tone: "text-primary" },
    { label: "Balance", value: balance, tone: "text-foreground" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted">A quick look at your day and your money.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-sm text-muted">{card.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${card.tone}`}>
              {formatMoney(card.value, profile.currency)}
            </p>
          </div>
        ))}
      </section>

      <section className="card p-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold">Today&apos;s tasks</h2>
            <p className="mt-1 text-sm text-muted">
              {done} of {data.taskRows.length} completed
            </p>
          </div>
          <span className="text-2xl font-bold text-primary">{progress}%</span>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-primary-soft">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
        <ul className="mt-5 space-y-2">
          {data.taskRows.slice(0, 5).map((task) => (
            <li key={task.id} className="flex items-center gap-3 text-sm">
              <span className={`size-2 rounded-full ${task.completed ? "bg-success" : "bg-border"}`} />
              <span className={task.completed ? "text-muted line-through" : ""}>{task.text}</span>
            </li>
          ))}
          {data.taskRows.length === 0 && (
            <li className="text-sm text-muted">No tasks yet — add one on the Tasks page.</li>
          )}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Recent transactions</h2>
        <ul className="mt-4 divide-y divide-border">
          {data.recent.map((tx) => (
            <li key={tx.id} className="flex items-center justify-between py-3 text-sm">
              <span className="capitalize">{tx.category ?? tx.kind}</span>
              <span className={tx.kind === "expense" ? "text-danger" : "text-success"}>
                {tx.kind === "expense" ? "−" : "+"}
                {formatMoney(tx.amountXof, profile.currency)}
              </span>
            </li>
          ))}
          {data.recent.length === 0 && <li className="py-3 text-sm text-muted">No transactions yet.</li>}
        </ul>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading dashboard…</div>}>
      <DashboardContent />
    </Suspense>
  );
}
