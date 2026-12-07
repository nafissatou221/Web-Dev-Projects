import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { transactions } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { formatMoney } from "@/lib/money";
import { BudgetManager } from "@/components/budget-manager";

export const metadata = { title: "Budget — LifeBalance" };

async function BudgetContent() {
  const identity = await requireUser();
  const rows = await withUser(identity.user.id, (tx) =>
    tx.select().from(transactions).orderBy(desc(transactions.createdAt)),
  );
  const items = rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    category: row.category,
    amountXof: row.amountXof,
    createdAt: row.createdAt.toISOString(),
  }));
  return (
    <BudgetManager
      initialTransactions={items}
      currency={identity.profile.currency}
      totals={{
        income: identity.profile.incomeXof,
        expenses: identity.profile.expensesXof,
        savings: identity.profile.savingsXof,
      }}
      formattedTotals={{
        income: formatMoney(identity.profile.incomeXof, identity.profile.currency),
        expenses: formatMoney(identity.profile.expensesXof, identity.profile.currency),
        savings: formatMoney(identity.profile.savingsXof, identity.profile.currency),
        balance: formatMoney(
          identity.profile.incomeXof - identity.profile.expensesXof - identity.profile.savingsXof,
          identity.profile.currency,
        ),
      }}
    />
  );
}

export default function BudgetPage() {
  return (
    <Suspense fallback={<div className="text-muted">Loading budget…</div>}>
      <BudgetContent />
    </Suspense>
  );
}
