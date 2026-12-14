import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIFFICULTIES, LEARNING_STATUSES } from "@/lib/constants";
import { baseOptions, exampleSchema, linkSchema, tableSchema } from "./_shared";

const grammarTopicSchema = new Schema(
  {
    titleUz: { type: String, required: true, trim: true },
    titleRu: { type: String, default: "" },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    shortExplanation: { type: String, default: "" },
    explanation: { type: String, default: "" },
    rules: { type: [String], default: [] },
    examples: { type: [exampleSchema], default: [] },
    tables: { type: [tableSchema], default: [] },
    relatedWords: [{ type: Schema.Types.ObjectId, ref: "Word" }],
    relatedExceptions: [{ type: Schema.Types.ObjectId, ref: "GrammarException" }],
    relatedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    links: { type: [linkSchema], default: [] },
    difficulty: { type: String, enum: DIFFICULTIES, default: "easy" },
    status: { type: String, enum: LEARNING_STATUSES, default: "new" },
    order: { type: Number, default: 0 },
  },
  baseOptions,
);

export type GrammarTopicDoc = InferSchemaType<typeof grammarTopicSchema>;
export const GrammarTopic: Model<GrammarTopicDoc> =
  models.GrammarTopic ?? model("GrammarTopic", grammarTopicSchema);
