"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney, toXof } from "@/lib/money";
import type { Currency } from "@/lib/db/schema";

type Entry = {
  id: string;
  kind: "income" | "expense" | "savings";
  category: string | null;
  amountXof: number;
  createdAt: string;
};

export function BudgetManager({
  initialTransactions,
  currency,
  totals,
  formattedTotals,
}: {
  initialTransactions: Entry[];
  currency: Currency;
  totals: { income: number; expenses: number; savings: number };
  formattedTotals: { income: string; expenses: string; savings: string; balance: string };
}) {
  const [entries, setEntries] = useState(initialTransactions);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [kind, setKind] = useState<Entry["kind"]>("income");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError("Enter a positive amount.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        category: kind === "expense" ? category : null,
        amountXof: toXof(numeric, currency),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not save transaction");
    setEntries([data.transaction, ...entries]);
    setAmount("");
    setCategory("");
    router.refresh();
  }

  async function reset() {
    if (!confirm("Delete all transactions and reset totals?")) return;
    const res = await fetch("/api/transactions", { method: "DELETE" });
    if (!res.ok) return;
    setEntries([]);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Budget</h1>
        <p className="mt-1 text-muted">Income, expenses and savings in {currency}.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Income", formattedTotals.income, "text-success"],
          ["Expenses", formattedTotals.expenses, "text-danger"],
          ["Savings", formattedTotals.savings, "text-primary"],
          ["Balance", formattedTotals.balance, "text-foreground"],
        ].map(([label, value, tone]) => (
          <div key={label} className="card p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className={`mt-2 text-xl font-semibold ${tone}`}>{value}</p>
          </div>
        ))}
      </section>

      <form onSubmit={submit} className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Add an entry</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Type</label>
            <select
              className="input"
              value={kind}
              onChange={(e) => setKind(e.target.value as Entry["kind"])}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="savings">Savings</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Amount ({currency})</label>
            <input className="input" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.00" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Category (expenses)</label>
            <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Clothing" maxLength={60} />
          </div>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Saving…" : "Add entry"}
        </button>
      </form>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent transactions</h2>
          <button onClick={reset} className="btn btn-danger text-sm" disabled={!entries.length}>
            Reset budget
          </button>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between py-3 text-sm">
              <span className="capitalize">{entry.category ?? entry.kind}</span>
              <span className={entry.kind === "expense" ? "text-danger" : "text-success"}>
                {entry.kind === "expense" ? "−" : "+"}
                {formatMoney(entry.amountXof, currency)}
              </span>
            </li>
          ))}
          {entries.length === 0 && <li className="py-6 text-center text-muted">No transactions yet.</li>}
        </ul>
      </section>
    </div>
  );
}
