import {
  boolean,
  index,
  pgSchema,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
  bigint,
} from "drizzle-orm/pg-core";

const auth = pgSchema("neon_auth");

/** Managed Better Auth owns this table. We only read the id/name/email. */
export const authUsers = auth.table("user", {
  id: uuid("id").primaryKey(),
  name: text("name"),
  email: text("email"),
});

export type Role = "member" | "admin";
export type Currency = "XOF" | "EUR" | "USD";
export type Theme = "light" | "dark";
export type TransactionKind = "income" | "expense" | "savings";

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member").$type<Role>(),
  currency: text("currency").notNull().default("XOF").$type<Currency>(),
  theme: text("theme").notNull().default("light").$type<Theme>(),
  incomeXof: bigint("income_xof", { mode: "number" }).notNull().default(0),
  expensesXof: bigint("expenses_xof", { mode: "number" }).notNull().default(0),
  savingsXof: bigint("savings_xof", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => userProfiles.userId, { onDelete: "cascade" }),
    text: text("text").notNull(),
    completed: boolean("completed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("tasks_user_idx").on(table.userId)],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => userProfiles.userId, { onDelete: "cascade" }),
    kind: text("kind").notNull().$type<TransactionKind>(),
    category: text("category"),
    amountXof: bigint("amount_xof", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("transactions_user_idx").on(table.userId)],
);

export const premiumContent = pgTable("premium_content", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const entitlements = pgTable(
  "entitlements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => userProfiles.userId, { onDelete: "cascade" }),
    contentId: uuid("content_id").references(() => premiumContent.id, {
      onDelete: "cascade",
    }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    grantedBy: uuid("granted_by").references(() => userProfiles.userId),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("entitlements_user_idx").on(table.userId)],
);

export const accessLogs = pgTable(
  "access_logs",
  {
    id: serial("id").primaryKey(),
    userId: uuid("user_id").notNull(),
    contentId: uuid("content_id").notNull(),
    decision: text("decision").notNull().$type<"allow" | "deny">(),
    reason: text("reason").notNull(),
    tokenId: uuid("token_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("access_logs_user_idx").on(table.userId)],
);
