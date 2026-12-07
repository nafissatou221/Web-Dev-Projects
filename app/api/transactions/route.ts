import { desc, eq, sql } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { transactions, userProfiles } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { apiRoute, badRequest } from "@/lib/http";
import { transactionCreateSchema } from "@/lib/validation";

export async function GET() {
  return apiRoute(async () => {
    const identity = await requireUser();
    const rows = await withUser(identity.user.id, (tx) =>
      tx.select().from(transactions).orderBy(desc(transactions.createdAt)),
    );
    return Response.json({ transactions: rows });
  });
}

export async function POST(request: Request) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const parsed = transactionCreateSchema.safeParse(await request.json());
    if (!parsed.success) throw badRequest();
    const { kind, category, amountXof } = parsed.data;

    const created = await withUser(identity.user.id, async (tx) => {
      const [row] = await tx
        .insert(transactions)
        .values({ userId: identity.user.id, kind, category: category ?? null, amountXof })
        .returning();

      if (kind === "income") {
        await tx
          .update(userProfiles)
          .set({ incomeXof: sql`${userProfiles.incomeXof} + ${amountXof}` })
          .where(eq(userProfiles.userId, identity.user.id));
      } else if (kind === "expense") {
        await tx
          .update(userProfiles)
          .set({ expensesXof: sql`${userProfiles.expensesXof} + ${amountXof}` })
          .where(eq(userProfiles.userId, identity.user.id));
      } else {
        await tx
          .update(userProfiles)
          .set({ savingsXof: sql`${userProfiles.savingsXof} + ${amountXof}` })
          .where(eq(userProfiles.userId, identity.user.id));
      }
      return row;
    });

    return Response.json({ transaction: created }, { status: 201 });
  });
}

export async function DELETE() {
  return apiRoute(async () => {
    const identity = await requireUser();
    await withUser(identity.user.id, async (tx) => {
      await tx.delete(transactions);
      await tx
        .update(userProfiles)
        .set({ incomeXof: 0, expensesXof: 0, savingsXof: 0 })
        .where(eq(userProfiles.userId, identity.user.id));
    });
    return Response.json({ ok: true });
  });
}
