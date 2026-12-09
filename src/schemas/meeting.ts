import { z } from 'zod';
import { objectIdSchema } from './common.js';
import { remindAtSchema } from './reminder.js';

export const MEETING_DURATIONS = [15, 30, 45, 60, 90, 120] as const;

export const MEETING_LIMITS = {
  titleMax: 120,
  maxInvitees: 50,
  /** Invitees are reminded this long before the start. */
  remindBeforeMs: 10 * 60_000,
  /** "Join" is offered from this long before the start. */
  joinEarlyMs: 10 * 60_000,
} as const;

/** Schedule a meeting in a room or Direct conversation. */
export const scheduleMeetingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give the meeting a title')
    .max(MEETING_LIMITS.titleMax, `Use ${MEETING_LIMITS.titleMax} characters or fewer`),
  startsAt: remindAtSchema,
  durationMins: z.coerce
    .number()
    .refine((n) => (MEETING_DURATIONS as readonly number[]).includes(n), 'Pick a length')
    .default(30),
  /** Others in the conversation to invite. Empty means everyone there. */
  inviteeIds: z.array(objectIdSchema).max(MEETING_LIMITS.maxInvitees).default([]),
});
export type ScheduleMeetingInput = z.infer<typeof scheduleMeetingSchema>;
