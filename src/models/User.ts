import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { baseOptions } from "./_shared";

/** O'quvchi akkaunti. Admin panelda yaratiladi; adminning o'zi .env orqali kiradi. */
const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "", trim: true },
    passwordHash: { type: String, required: true },
    sessionVersion: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  baseOptions,
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User: Model<UserDoc> = models.User ?? model("User", userSchema);
