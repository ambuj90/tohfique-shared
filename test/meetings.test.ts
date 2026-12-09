import { describe, expect, it } from 'vitest';
import { NOTIFICATION_TYPES, scheduleMeetingSchema } from '../src/index.js';

const inMin = (m: number) => new Date(Date.now() + m * 60_000).toISOString();

describe('meeting schema', () => {
  it('needs a title and a future time; 30 minutes by default', () => {
    const v = scheduleMeetingSchema.parse({ title: ' Sprint review ', startsAt: inMin(60) });
    expect(v).toMatchObject({ title: 'Sprint review', durationMins: 30, inviteeIds: [] });
    expect(scheduleMeetingSchema.safeParse({ title: '', startsAt: inMin(60) }).success).toBe(false);
    expect(scheduleMeetingSchema.safeParse({ title: 'x', startsAt: inMin(-1) }).success).toBe(
      false,
    );
  });

  it('only offers set lengths', () => {
    expect(
      scheduleMeetingSchema.safeParse({ title: 'x', startsAt: inMin(60), durationMins: 45 })
        .success,
    ).toBe(true);
    expect(
      scheduleMeetingSchema.safeParse({ title: 'x', startsAt: inMin(60), durationMins: 7 }).success,
    ).toBe(false);
  });

  it('meetings have their own Inbox type', () => {
    expect(NOTIFICATION_TYPES).toContain('meeting');
  });
});
