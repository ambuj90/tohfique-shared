import { z } from 'zod';

export const CALL_LIMITS = {
  /** People in one call. */
  maxParticipants: 50,
  /** The app checks in this often while in a call. */
  heartbeatMs: 30_000,
  /** Someone who hasn't checked in for this long has left. */
  staleMs: 75_000,
} as const;

/** Start or join the call in a conversation. `mode` only matters when starting. */
export const joinCallSchema = z.object({
  mode: z.enum(['huddle', 'meeting']).default('huddle'),
});
export type JoinCallInput = z.infer<typeof joinCallSchema>;
