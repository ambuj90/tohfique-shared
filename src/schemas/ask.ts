import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const AI_LIMITS = {
  /** Questions per person per day (UTC). */
  perUserPerDay: 20,
  /** Questions per workspace per day (UTC), across everyone. */
  perWorkspacePerDay: 200,
  /** Messages given to the model as sources for one answer. */
  maxSources: 20,
  /** Most messages read for one summary (newest kept). */
  maxSummaryMessages: 150,
  questionMin: 3,
  questionMax: 300,
} as const;

/** Ask a question answered from the conversations you can read. */
export const askSchema = z.object({
  question: z
    .string()
    .trim()
    .min(AI_LIMITS.questionMin, 'Ask a slightly longer question')
    .max(AI_LIMITS.questionMax, `Keep questions under ${AI_LIMITS.questionMax} characters`),
});
export type AskInput = z.infer<typeof askSchema>;

/** "Catch me up": optionally from where you were when you opened the conversation. */
export const catchUpSchema = z.object({ afterMessageId: objectIdSchema.nullish() });
export type CatchUpInput = z.infer<typeof catchUpSchema>;
