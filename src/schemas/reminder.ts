import { z } from 'zod';
import { objectIdSchema } from './common.js';

/** Reminder rules shared by the API and the app. */
export const REMINDER_LIMITS = {
  /** Earliest allowed time, from now. */
  minLeadMs: 30_000,
  /** Latest allowed time, from now (one year). */
  maxLeadMs: 365 * 86_400_000,
  /** Upcoming reminders one person can have in a workspace. */
  maxPending: 200,
} as const;

/** An ISO time between 30 seconds and one year from now. */
export const remindAtSchema = z.iso.datetime().refine(
  (v) => {
    const lead = new Date(v).getTime() - Date.now();
    return lead >= REMINDER_LIMITS.minLeadMs && lead <= REMINDER_LIMITS.maxLeadMs;
  },
  { message: 'Pick a time between 30 seconds and a year from now' },
);

/** Remind me about a message. Replaces any upcoming reminder for the same message. */
export const createReminderSchema = z.object({
  messageId: objectIdSchema,
  remindAt: remindAtSchema,
});
export type CreateReminderInput = z.infer<typeof createReminderSchema>;

/** Move a reminder to a new time (also re-arms one that already went off). */
export const updateReminderSchema = z.object({ remindAt: remindAtSchema });
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;

export const listRemindersQuerySchema = z.object({
  status: z.enum(['upcoming', 'done']).default('upcoming'),
});
export type ListRemindersQuery = z.infer<typeof listRemindersQuerySchema>;
