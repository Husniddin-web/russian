import { Schema } from "mongoose";

/** Ruscha misol va uning o'zbekcha tarjimasi. */
export const exampleSchema = new Schema(
  { ru: { type: String, required: true, trim: true }, uz: { type: String, trim: true, default: "" } },
  { _id: false },
);

/** Grammatika jadvallari: sarlavha, ustunlar va qatorlar. */
export const tableSchema = new Schema(
  {
    title: { type: String, default: "" },
    headers: { type: [String], default: [] },
    rows: { type: [[String]], default: [] },
  },
  { _id: false },
);

export const linkSchema = new Schema(
  { title: { type: String, required: true }, url: { type: String, required: true } },
  { _id: false },
);

export const baseOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      delete ret._id;
      return ret;
    },
  },
} as const;
