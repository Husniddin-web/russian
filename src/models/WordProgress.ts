import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { LEARNING_STATUSES } from "@/lib/constants";
import { baseOptions } from "./_shared";

/** Takrorlash jadvali (SM-2 asosida) — har bir foydalanuvchi va so'z uchun bitta yozuv. */
const wordProgressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    word: { type: Schema.Types.ObjectId, ref: "Word", required: true },
    status: { type: String, enum: LEARNING_STATUSES, default: "learning" },
    inReviewList: { type: Boolean, default: false },
    easeFactor: { type: Number, default: 2.5 },
    interval: { type: Number, default: 0 },
    repetitions: { type: Number, default: 0 },
    dueAt: { type: Date, default: () => new Date() },
    lastReviewedAt: { type: Date },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
  },
  baseOptions,
);
wordProgressSchema.index({ user: 1, word: 1 }, { unique: true });
wordProgressSchema.index({ user: 1, dueAt: 1 });
wordProgressSchema.index({ word: 1 });

export type WordProgressDoc = InferSchemaType<typeof wordProgressSchema>;
export const WordProgress: Model<WordProgressDoc> =
  models.WordProgress ?? model("WordProgress", wordProgressSchema);
