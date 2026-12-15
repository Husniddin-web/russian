import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIFFICULTIES } from "@/lib/constants";
import { baseOptions, exampleSchema } from "./_shared";

const grammarExceptionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    grammarTopic: { type: Schema.Types.ObjectId, ref: "GrammarTopic" },
    examples: { type: [exampleSchema], default: [] },
    explanation: { type: String, default: "" },
    memoryTip: { type: String, default: "" },
    difficulty: { type: String, enum: DIFFICULTIES, default: "medium" },
    relatedExceptions: [{ type: Schema.Types.ObjectId, ref: "GrammarException" }],
  },
  baseOptions,
);

export type GrammarExceptionDoc = InferSchemaType<typeof grammarExceptionSchema>;
export const GrammarException: Model<GrammarExceptionDoc> =
  models.GrammarException ?? model("GrammarException", grammarExceptionSchema);
