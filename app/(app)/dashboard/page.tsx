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
      .limit(6);
    return { taskRows, recent };
  });

  const done = data.taskRows.filter((task) => task.completed).length;
  const progress = data.taskRows.length ? Math.round((done / data.taskRows.length) * 100) : 0;
  const balance = profile.incomeXof - profile.expensesXof - profile.savingsXof;
  const firstName = (identity.user.name ?? "there").split(" ")[0];
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{today}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Good day, {firstName}</h1>
        </div>
        <p className="text-sm text-[var(--muted)]">Here is where things stand.</p>
      </div>

      <section className="card px-6 py-5">
        <div className="stat-strip">
          {[
            ["In", formatMoney(profile.incomeXof, profile.currency), "text-[var(--success)]"],
            ["Out", formatMoney(profile.expensesXof, profile.currency), "text-[var(--danger)]"],
            ["Saved", formatMoney(profile.savingsXof, profile.currency), "text-[var(--heading)]"],
            ["Left", formatMoney(balance, profile.currency), "text-[var(--foreground)]"],
          ].map(([label, value, tone]) => (
            <div key={label} className="stat-item py-1">
              <p className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</p>
              <p className={`mt-1 text-xl font-semibold ${tone}`}>{value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Today</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {done} done out of {data.taskRows.length}
              </p>
            </div>
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(var(--primary) ${progress}%, var(--primary-soft) 0)`,
              }}
            >
              <div className="progress-ring-inner">{progress}%</div>
            </div>
          </div>
          <ul className="mt-6 space-y-2">
            {data.taskRows.slice(0, 4).map((task) => (
              <li key={task.id} className="flex items-center gap-3 text-sm">
                <span className={`h-2 w-2 rounded-full ${task.completed ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`} />
                <span className={task.completed ? "text-[var(--muted)] line-through" : ""}>{task.text}</span>
              </li>
            ))}
            {data.taskRows.length === 0 && (
              <li className="text-sm text-[var(--muted)]">Nothing planned yet. Add a task to start.</li>
            )}
          </ul>
        </section>

        <section className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Latest movement</h2>
            <span className="text-xs text-[var(--muted)]">last {data.recent.length}</span>
          </div>
          <ul className="mt-5 divide-y divide-[var(--border)]">
            {data.recent.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">{tx.category ?? tx.kind}</p>
                  <p className="text-xs capitalize text-[var(--muted)]">{tx.kind}</p>
                </div>
                <span className={tx.kind === "expense" ? "text-[var(--danger)]" : "text-[var(--success)]"}>
                  {tx.kind === "expense" ? "−" : "+"}
                  {formatMoney(tx.amountXof, profile.currency)}
                </span>
              </li>
            ))}
            {data.recent.length === 0 && (
              <li className="py-6 text-sm text-[var(--muted)]">No money movement recorded.</li>
            )}
          </ul>
        </section>
      </div>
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
