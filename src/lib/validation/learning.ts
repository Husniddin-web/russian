import { EXCEPTION_STATUSES, LEARNING_STATUSES } from "@/lib/constants";
import { REVIEW_GRADES } from "@/lib/srs";
import { z } from "./zod-uz";

export const reviewInput = z.object({ grade: z.enum(REVIEW_GRADES) });
export const wordFlagsInput = z.object({ favorite: z.boolean().optional(), inReviewList: z.boolean().optional() });
export const grammarStatusInput = z.object({ status: z.enum(LEARNING_STATUSES) });
export const exceptionStatusInput = z.object({ status: z.enum(EXCEPTION_STATUSES) });
export const lessonCompleteInput = z.object({ completed: z.boolean() });
export const gameResultInput = z.object({
  mode: z.string().min(1).max(50),
  correct: z.number().int().min(0),
  total: z.number().int().min(0),
  words: z.array(z.object({ id: z.string(), correct: z.boolean() })).max(200).optional(),
});
