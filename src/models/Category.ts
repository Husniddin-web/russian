import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { CATEGORY_TYPES } from "@/lib/constants";
import { baseOptions } from "./_shared";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    nameRu: { type: String, trim: true, default: "" },
    slug: { type: String, required: true, trim: true, lowercase: true },
    type: { type: String, enum: CATEGORY_TYPES, required: true },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  baseOptions,
);
categorySchema.index({ type: 1, slug: 1 }, { unique: true });

export type CategoryDoc = InferSchemaType<typeof categorySchema>;
export const Category: Model<CategoryDoc> = models.Category ?? model("Category", categorySchema);
