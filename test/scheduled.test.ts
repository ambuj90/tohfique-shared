import { describe, expect, it } from 'vitest';
import { createScheduledSchema, updateScheduledSchema } from '../src/index.js';

const inMin = (m: number) => new Date(Date.now() + m * 60_000).toISOString();

describe('scheduled message schemas', () => {
  it('needs text and a future time; repeats once by default', () => {
    const v = createScheduledSchema.parse({ text: '  Standup time! ', sendAt: inMin(60) });
    expect(v).toMatchObject({ text: 'Standup time!', repeat: 'none', timezone: 'UTC' });
    expect(createScheduledSchema.safeParse({ text: '   ', sendAt: inMin(60) }).success).toBe(false);
    expect(createScheduledSchema.safeParse({ text: 'hi', sendAt: inMin(-5) }).success).toBe(false);
  });

  it('accepts repeats and real time zones only', () => {
    expect(
      createScheduledSchema.parse({
        text: 'hi',
        sendAt: inMin(60),
        repeat: 'weekdays',
        timezone: 'Asia/Kolkata',
      }).repeat,
    ).toBe('weekdays');
    expect(
      createScheduledSchema.safeParse({ text: 'hi', sendAt: inMin(60), repeat: 'hourly' }).success,
    ).toBe(false);
    expect(
      createScheduledSchema.safeParse({ text: 'hi', sendAt: inMin(60), timezone: 'Mars/Base' })
        .success,
    ).toBe(false);
  });

  it('updates need at least one field', () => {
    expect(updateScheduledSchema.safeParse({}).success).toBe(false);
    expect(updateScheduledSchema.safeParse({ repeat: 'daily' }).success).toBe(true);
  });
});
