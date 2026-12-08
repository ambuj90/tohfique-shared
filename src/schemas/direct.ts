import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { objectIdSchema } from './common.js';

/** Circles are small private group conversations (you + up to 14 others). */
export const CIRCLE_MAX_MEMBERS = 15;

/** POST /workspaces/:id/dms — find or create the 1:1 conversation (yourself = notes). */
export const openDmSchema = z.object({ userId: objectIdSchema });
export type OpenDmInput = z.infer<typeof openDmSchema>;

const circleName = z
  .string()
  .trim()
  .max(LIMITS.roomNameMax, `Use at most ${LIMITS.roomNameMax} characters`);

/** POST /workspaces/:id/circles — memberIds are the *other* people. */
export const createCircleSchema = z.object({
  name: circleName.default(''),
  memberIds: z
    .array(objectIdSchema)
    .min(2, 'Pick at least two people (or start a direct message)')
    .max(CIRCLE_MAX_MEMBERS - 1, `A circle can have up to ${CIRCLE_MAX_MEMBERS} people`),
});
export type CreateCircleInput = z.infer<typeof createCircleSchema>;

export const updateCircleSchema = z.object({ name: circleName });
export type UpdateCircleInput = z.infer<typeof updateCircleSchema>;

export const addCircleMembersSchema = z.object({
  userIds: z
    .array(objectIdSchema)
    .min(1, 'Pick at least one person')
    .max(CIRCLE_MAX_MEMBERS - 2),
});
export type AddCircleMembersInput = z.infer<typeof addCircleMembersSchema>;

/** GET /conversations/:id/search?q= — simple in-conversation search. */
export const conversationSearchSchema = z.object({
  q: z.string().trim().min(2, 'Type at least 2 characters').max(100),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type ConversationSearchQuery = z.infer<typeof conversationSearchSchema>;
