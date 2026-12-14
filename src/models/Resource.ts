import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DIFFICULTIES, RESOURCE_TYPES } from "@/lib/constants";
import { baseOptions } from "./_shared";

const resourceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    url: { type: String, required: true, trim: true },
    type: { type: String, enum: RESOURCE_TYPES, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    difficulty: { type: String, enum: DIFFICULTIES, default: "easy" },
    notes: { type: String, default: "" },
  },
  baseOptions,
);

export type ResourceDoc = InferSchemaType<typeof resourceSchema>;
export const Resource: Model<ResourceDoc> = models.Resource ?? model("Resource", resourceSchema);
