import { sql } from "drizzle-orm";
import { db } from "./client";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Run work in a transaction with the authenticated user bound to the
 * session. RLS policies read `app.user_id`, so every query in `work` is
 * restricted to that user's rows even if application code forgets a WHERE.
 */
export async function withUser<T>(
  userId: string,
  work: (tx: Tx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
    return work(tx);
  });
}
