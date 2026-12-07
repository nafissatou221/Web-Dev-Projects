import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

/**
 * WebSocket pool: keeps a real session so we can `SET LOCAL app.user_id`
 * inside a transaction and let Postgres RLS enforce tenant isolation.
 */
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
});

export const db = drizzle(pool, { schema });
