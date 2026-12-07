import { z } from "zod";

export const taskCreateSchema = z.object({
  text: z.string().trim().min(1).max(200),
});

export const taskUpdateSchema = z.object({
  completed: z.boolean(),
});

export const transactionCreateSchema = z.object({
  kind: z.enum(["income", "expense", "savings"]),
  category: z.string().trim().max(60).nullable().optional(),
  amountXof: z.number().int().positive(),
});

export const settingsSchema = z.object({
  currency: z.enum(["XOF", "EUR", "USD"]),
  theme: z.enum(["light", "dark"]),
});

export const contentCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  title: z.string().trim().min(1).max(200),
  body: z.string().min(1),
  published: z.boolean().default(false),
});

export const entitlementGrantSchema = z.object({
  userId: z.string().uuid(),
  contentId: z.string().uuid().nullable(),
  expiresAt: z.string().nullable(),
});
