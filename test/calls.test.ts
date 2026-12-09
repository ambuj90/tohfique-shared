import { describe, expect, it } from 'vitest';
import { CALL_LIMITS, joinCallSchema } from '../src/index.js';

describe('call schemas', () => {
  it('defaults to a huddle and accepts meetings', () => {
    expect(joinCallSchema.parse({}).mode).toBe('huddle');
    expect(joinCallSchema.parse({ mode: 'meeting' }).mode).toBe('meeting');
    expect(joinCallSchema.safeParse({ mode: 'webinar' }).success).toBe(false);
  });

  it('treats people as gone well after a missed check-in', () => {
    expect(CALL_LIMITS.staleMs).toBeGreaterThan(2 * CALL_LIMITS.heartbeatMs);
  });
});
