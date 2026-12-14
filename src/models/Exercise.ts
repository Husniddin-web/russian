import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIFFICULTIES, EXERCISE_TYPES } from "@/lib/constants";
import { baseOptions } from "./_shared";

const exerciseSchema = new Schema(
  {
    type: { type: String, enum: EXERCISE_TYPES, required: true },
    question: { type: String, required: true },
    options: { type: [String], default: [] },
    answer: { type: String, required: true },
    explanation: { type: String, default: "" },
    lesson: { type: Schema.Types.ObjectId, ref: "Lesson" },
    difficulty: { type: String, enum: DIFFICULTIES, default: "easy" },
  },
  baseOptions,
);

export type ExerciseDoc = InferSchemaType<typeof exerciseSchema>;
export const Exercise: Model<ExerciseDoc> = models.Exercise ?? model("Exercise", exerciseSchema);
