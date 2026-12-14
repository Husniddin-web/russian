import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { LEVELS } from "@/lib/constants";
import { baseOptions, exampleSchema, linkSchema } from "./_shared";

const lessonSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    level: { type: String, enum: LEVELS, required: true },
    order: { type: Number, default: 0 },
    description: { type: String, default: "" },
    objectives: { type: [String], default: [] },
    content: { type: String, default: "" },
    grammarTopics: [{ type: Schema.Types.ObjectId, ref: "GrammarTopic" }],
    words: [{ type: Schema.Types.ObjectId, ref: "Word" }],
    examples: { type: [exampleSchema], default: [] },
    exercises: [{ type: Schema.Types.ObjectId, ref: "Exercise" }],
    exceptions: [{ type: Schema.Types.ObjectId, ref: "GrammarException" }],
    links: { type: [linkSchema], default: [] },
    completedAt: { type: Date, default: null },
  },
  baseOptions,
);
lessonSchema.index({ level: 1, order: 1 });

export type LessonDoc = InferSchemaType<typeof lessonSchema>;
export const Lesson: Model<LessonDoc> = models.Lesson ?? model("Lesson", lessonSchema);
