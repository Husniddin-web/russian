import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { baseOptions } from "./_shared";

const importHistorySchema = new Schema(
  {
    type: { type: String, required: true },
    fileName: { type: String, default: "" },
    mode: { type: String, enum: ["skip", "update", "all"], required: true },
    total: { type: Number, default: 0 },
    created: { type: Number, default: 0 },
    updated: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    errorMessages: { type: [String], default: [] },
  },
  baseOptions,
);

export type ImportHistoryDoc = InferSchemaType<typeof importHistorySchema>;
export const ImportHistory: Model<ImportHistoryDoc> =
  models.ImportHistory ?? model("ImportHistory", importHistorySchema);
