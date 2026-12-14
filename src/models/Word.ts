import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIFFICULTIES, GENDERS, LEVELS, PARTS_OF_SPEECH } from "@/lib/constants";
import { baseOptions } from "./_shared";

const wordSchema = new Schema(
  {
    russian: { type: String, required: true, trim: true },
    uzbek: { type: String, required: true, trim: true },
    transcription: { type: String, default: "" },
    audioUrl: { type: String, default: "" },
    partOfSpeech: { type: String, enum: PARTS_OF_SPEECH },
    gender: { type: String, enum: GENDERS },
    plural: { type: String, default: "" },
    exampleRu: { type: String, default: "" },
    exampleUz: { type: String, default: "" },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    level: { type: String, enum: LEVELS },
    difficulty: { type: String, enum: DIFFICULTIES, default: "easy" },
    notes: { type: String, default: "" },
    grammarTopic: { type: Schema.Types.ObjectId, ref: "GrammarTopic" },
    favorite: { type: Boolean, default: false },
  },
  baseOptions,
);
wordSchema.index({ russian: 1 });
wordSchema.index({ category: 1, difficulty: 1, gender: 1 });
wordSchema.index({ russian: "text", uzbek: "text" });

export type WordDoc = InferSchemaType<typeof wordSchema>;
export const Word: Model<WordDoc> = models.Word ?? model("Word", wordSchema);
