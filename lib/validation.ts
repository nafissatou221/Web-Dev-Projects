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

