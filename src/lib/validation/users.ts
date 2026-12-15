import { z } from "./zod-uz";

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Login kamida 3 ta belgi bo'lsin")
  .max(32, "Login 32 ta belgidan oshmasin")
  .regex(/^[a-z0-9_.-]+$/, "Loginda faqat lotin harflari, raqamlar, _ . - bo'lishi mumkin");

const password = z.string().min(6, "Parol kamida 6 ta belgi bo'lsin").max(100);

export const userCreateInput = z.object({
  username,
  name: z.string().trim().max(100).default(""),
  password,
});

export const userUpdateInput = z.object({
  name: z.string().trim().max(100).optional(),
  password: password.optional(),
  active: z.boolean().optional(),
});

export type UserCreateInput = z.input<typeof userCreateInput>;
