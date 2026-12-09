import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { timezoneSchema } from './common.js';
import { remindAtSchema } from './reminder.js';

/** How often a scheduled message repeats. */
export const SCHEDULE_REPEATS = ['none', 'daily', 'weekdays', 'weekly'] as const;
export type ScheduleRepeat = (typeof SCHEDULE_REPEATS)[number];

export const SCHEDULE_LIMITS = {
  /** Scheduled messages one person can have in a workspace. */
  maxPerUser: 50,
} as const;

const scheduledText = z
  .string()
  .max(LIMITS.messageMax, `Messages can be up to ${LIMITS.messageMax} characters`)
  .transform((s) => s.replace(/\r\n/g, '\n').trim())
  .refine((s) => s.length > 0, 'Write a message first');

/** Post a message later, once or on a repeat. Times repeat in `timezone`. */
export const createScheduledSchema = z.object({
  text: scheduledText,
  sendAt: remindAtSchema,
  repeat: z.enum(SCHEDULE_REPEATS).default('none'),
  timezone: timezoneSchema.default('UTC'),
});
export type CreateScheduledInput = z.infer<typeof createScheduledSchema>;

export const updateScheduledSchema = z
  .object({
    text: scheduledText,
    sendAt: remindAtSchema,
    repeat: z.enum(SCHEDULE_REPEATS),
    timezone: timezoneSchema,
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateScheduledInput = z.infer<typeof updateScheduledSchema>;
