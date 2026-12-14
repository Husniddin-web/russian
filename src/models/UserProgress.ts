import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { baseOptions } from "./_shared";

export const PROGRESS_KINDS = ["grammar", "exception", "lesson", "favorite"] as const;
export type ProgressKind = (typeof PROGRESS_KINDS)[number];

/** Foydalanuvchining grammatika/istisno holati, tugatilgan darslari va sevimli so'zlari. */
const userProgressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    kind: { type: String, enum: PROGRESS_KINDS, required: true },
    ref: { type: Schema.Types.ObjectId, required: true },
    status: { type: String, default: "" },
    completedAt: { type: Date, default: null },
  },
  baseOptions,
);
userProgressSchema.index({ user: 1, kind: 1, ref: 1 }, { unique: true });
userProgressSchema.index({ kind: 1, ref: 1 });

export type UserProgressDoc = InferSchemaType<typeof userProgressSchema>;
export const UserProgress: Model<UserProgressDoc> = models.UserProgress ?? model("UserProgress", userProgressSchema);
