import { describe, expect, it } from 'vitest';
import { createInviteSchema, GUEST_MAX_ROOMS } from '../src/index.js';

const room = '64b7f0c2a1b2c3d4e5f60718';

describe('guest invites', () => {
  it('need emails and at least one room', () => {
    expect(
      createInviteSchema.safeParse({ role: 'guest', emails: ['a@b.co'], roomIds: [room] }).success,
    ).toBe(true);
    expect(createInviteSchema.safeParse({ role: 'guest', roomIds: [room] }).success).toBe(false);
    expect(createInviteSchema.safeParse({ role: 'guest', emails: ['a@b.co'] }).success).toBe(false);
    expect(
      createInviteSchema.safeParse({
        role: 'guest',
        emails: ['a@b.co'],
        roomIds: Array(GUEST_MAX_ROOMS + 1).fill(room),
      }).success,
    ).toBe(false);
  });

  it('rooms are only for guest invites', () => {
    expect(createInviteSchema.safeParse({ role: 'member', roomIds: [room] }).success).toBe(false);
    expect(createInviteSchema.parse({}).role).toBe('member');
  });
});
