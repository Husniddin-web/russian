import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ACTIVITY_TYPES = [
  "word_review",
  "lesson_completed",
  "grammar_studied",
  "exception_status",
  "game_session",
] as const;

/** Statistika va streak shu yozuvlardan hisoblanadi. */
const activitySchema = new Schema(
  {
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    title: { type: String, default: "" },
    refId: { type: Schema.Types.ObjectId },
    mode: { type: String },
    correct: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
activitySchema.index({ createdAt: -1 });

export type ActivityDoc = InferSchemaType<typeof activitySchema>;
export const Activity: Model<ActivityDoc> = models.Activity ?? model("Activity", activitySchema);
