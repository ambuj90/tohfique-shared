import { describe, expect, it } from 'vitest';
import {
  NOTIFICATION_TYPES,
  createReminderSchema,
  listNotificationsQuerySchema,
  listRemindersQuerySchema,
  updateReminderSchema,
} from '../src/index.js';

const id = '64b7f0c2a1b2c3d4e5f60718';
const inMs = (ms: number) => new Date(Date.now() + ms).toISOString();

describe('reminder schemas', () => {
  it('accepts a time between a minute and a year away', () => {
    expect(
      createReminderSchema.safeParse({ messageId: id, remindAt: inMs(3_600_000) }).success,
    ).toBe(true);
    expect(updateReminderSchema.safeParse({ remindAt: inMs(300 * 86_400_000) }).success).toBe(true);
  });

  it('rejects past, too-soon and too-far times', () => {
    for (const ms of [-60_000, 5_000, 400 * 86_400_000]) {
      expect(createReminderSchema.safeParse({ messageId: id, remindAt: inMs(ms) }).success).toBe(
        false,
      );
    }
    expect(
      createReminderSchema.safeParse({ messageId: 'nope', remindAt: inMs(3_600_000) }).success,
    ).toBe(false);
    expect(updateReminderSchema.safeParse({ remindAt: 'tomorrow' }).success).toBe(false);
  });

  it('lists upcoming by default and filters the Inbox by reminders', () => {
    expect(listRemindersQuerySchema.parse({}).status).toBe('upcoming');
    expect(listRemindersQuerySchema.safeParse({ status: 'later' }).success).toBe(false);
    expect(NOTIFICATION_TYPES).toContain('reminder');
    expect(listNotificationsQuerySchema.parse({ type: 'reminder' }).type).toBe('reminder');
  });
});
