import { z } from 'zod';
import { objectIdSchema } from './common.js';

/** PUT /messages/:id/subscription — follow a thread (optionally muted). */
export const followThreadSchema = z.object({ muted: z.boolean().default(false) });
export type FollowThreadInput = z.infer<typeof followThreadSchema>;

/** POST /messages/:id/thread-read — read up to this reply. */
export const threadReadSchema = z.object({ messageId: objectIdSchema });
export type ThreadReadInput = z.infer<typeof threadReadSchema>;

export const threadsQuerySchema = z.object({
  unreadOnly: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(50).default(30),
  /** Cursor: lastReplyAt ISO of the last item from the previous page. */
  before: z.iso.datetime().optional(),
});
export type ThreadsQuery = z.infer<typeof threadsQuerySchema>;
