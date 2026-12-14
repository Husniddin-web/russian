import { z } from "./zod-uz";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Loginni kiriting"),
  password: z.string().min(1, "Parolni kiriting"),
});

export type LoginInput = z.infer<typeof loginSchema>;
