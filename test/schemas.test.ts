import { describe, expect, it } from 'vitest';
import {
  hasWorkspaceRole,
  isApiError,
  loginSchema,
  rtRoom,
  signupSchema,
  slugSchema,
  timezoneSchema,
  usernameSchema,
  updateProfileSchema,
  setStatusSchema,
  changePasswordSchema,
  updatePreferencesSchema,
  createWorkspaceSchema,
  createInviteSchema,
  updateWorkspaceSchema,
  createRoomSchema,
  updateRoomSchema,
  sendMessageSchema,
  parseMentions,
  emojiSchema,
  createCircleSchema,
  analyticsQuerySchema,
} from '../src/index.js';

describe('signupSchema', () => {
  it('normalises email and username', () => {
    const parsed = signupSchema.parse({
      name: '  Ada Lovelace ',
      username: 'Ada.L',
      email: ' ADA@Example.COM ',
      password: 'correct-horse',
    });
    expect(parsed.email).toBe('ada@example.com');
    expect(parsed.username).toBe('ada.l');
    expect(parsed.name).toBe('Ada Lovelace');
  });

  it('rejects short passwords and bad emails', () => {
    const result = signupSchema.safeParse({
      name: 'A',
      username: 'abc',
      email: 'not-an-email',
      password: 'short',
    });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['email', 'password']));
  });
});

describe('field schemas', () => {
  it('validates usernames', () => {
    expect(usernameSchema.safeParse('good_name').success).toBe(true);
    expect(usernameSchema.safeParse('-bad').success).toBe(false);
    expect(usernameSchema.safeParse('ab').success).toBe(false);
  });

  it('validates slugs', () => {
    expect(slugSchema.safeParse('design-team').success).toBe(true);
    expect(slugSchema.safeParse('design--team').success).toBe(false);
  });

  it('validates timezones', () => {
    expect(timezoneSchema.safeParse('Asia/Kolkata').success).toBe(true);
    expect(timezoneSchema.safeParse('Mars/Olympus').success).toBe(false);
  });

  it('requires a password on login', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});

describe('helpers', () => {
  it('compares workspace roles', () => {
    expect(hasWorkspaceRole('owner', 'admin')).toBe(true);
    expect(hasWorkspaceRole('member', 'admin')).toBe(false);
    expect(hasWorkspaceRole('admin', 'admin')).toBe(true);
  });

  it('detects error envelopes', () => {
    expect(isApiError({ error: { code: 'NOT_FOUND', message: 'x' } })).toBe(true);
    expect(isApiError({ data: 1 })).toBe(false);
    expect(isApiError(null)).toBe(false);
  });

  it('builds room names', () => {
    expect(rtRoom.conversation('abc')).toBe('conv:abc');
  });
});

describe('profile schemas', () => {
  it('rejects an empty profile update', () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
    expect(updateProfileSchema.safeParse({ bio: 'Hi' }).success).toBe(true);
  });

  it('defaults status fields and validates duration', () => {
    expect(setStatusSchema.parse({ text: 'Lunch' })).toEqual({
      emoji: null,
      text: 'Lunch',
      duration: null,
    });
    expect(setStatusSchema.safeParse({ duration: 'forever' }).success).toBe(false);
  });

  it('requires a different new password', () => {
    const r = changePasswordSchema.safeParse({
      currentPassword: 'samesame1',
      newPassword: 'samesame1',
    });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['newPassword']);
  });

  it('accepts partial nested preferences', () => {
    expect(updatePreferencesSchema.parse({ notifications: { sound: false } })).toEqual({
      notifications: { sound: false },
    });
    expect(
      updatePreferencesSchema.safeParse({ notifications: { defaultLevel: 'default' } }).success,
    ).toBe(false);
  });
});

describe('workspace schemas', () => {
  it('rejects reserved slugs and normalises names', () => {
    expect(createWorkspaceSchema.safeParse({ name: 'Acme', slug: 'admin' }).success).toBe(false);
    expect(createWorkspaceSchema.parse({ name: '  Acme Inc ' })).toEqual({ name: 'Acme Inc' });
  });

  it('defaults invite options and never allows owner invites', () => {
    expect(createInviteSchema.parse({})).toEqual({
      role: 'member',
      roomIds: [],
      maxUses: 25,
      expiresInDays: 7,
    });
    expect(createInviteSchema.safeParse({ role: 'owner' }).success).toBe(false);
  });

  it('validates allowed email domains', () => {
    expect(
      updateWorkspaceSchema.safeParse({ settings: { allowedEmailDomains: ['acme.com'] } }).success,
    ).toBe(true);
    expect(
      updateWorkspaceSchema.safeParse({ settings: { allowedEmailDomains: ['@acme'] } }).success,
    ).toBe(false);
  });
});

describe('room schemas', () => {
  it('defaults to a public room and requires a real name', () => {
    expect(createRoomSchema.parse({ name: ' Launch plans ' })).toEqual({
      name: 'Launch plans',
      visibility: 'public',
      topic: '',
      description: '',
      memberIds: [],
    });
    expect(createRoomSchema.safeParse({ name: '---' }).success).toBe(false);
    expect(createRoomSchema.safeParse({ name: 'ok', memberIds: ['nope'] }).success).toBe(false);
  });

  it('rejects empty updates', () => {
    expect(updateRoomSchema.safeParse({}).success).toBe(false);
    expect(updateRoomSchema.safeParse({ topic: '' }).success).toBe(true);
  });
});

describe('messages', () => {
  it('normalises text and requires content', () => {
    expect(sendMessageSchema.parse({ clientId: 'abcdefgh1', text: 'hi\r\nthere  \n' })).toEqual({
      clientId: 'abcdefgh1',
      text: 'hi\nthere',
      attachmentIds: [],
      parentId: null,
    });
    expect(sendMessageSchema.safeParse({ clientId: 'abcdefgh1', text: '   ' }).success).toBe(false);
    expect(sendMessageSchema.safeParse({ clientId: 'x', text: 'hi' }).success).toBe(false);
  });

  it('parses mentions but not emails or code', () => {
    expect(parseMentions('hey @Ada and @bob.k, cc @here — mail a@b.co `@notme`')).toEqual({
      usernames: ['ada', 'bob.k'],
      here: true,
      room: false,
    });
    expect(parseMentions('@everyone ```@nope```').room).toBe(true);
    expect(parseMentions('@everyone ```@nope```').usernames).toEqual([]);
  });

  it('accepts emoji and shortcodes only', () => {
    expect(emojiSchema.safeParse('👍').success).toBe(true);
    expect(emojiSchema.safeParse(':party_parrot:').success).toBe(true);
    expect(emojiSchema.safeParse('<b>').success).toBe(false);
  });
});

describe('circles', () => {
  const id = (n: number) => n.toString(16).padStart(24, '0');
  it('needs at least two other people and caps size', () => {
    expect(createCircleSchema.safeParse({ memberIds: [id(1)] }).success).toBe(false);
    expect(createCircleSchema.parse({ memberIds: [id(1), id(2)] })).toEqual({
      name: '',
      memberIds: [id(1), id(2)],
    });
    expect(
      createCircleSchema.safeParse({ memberIds: Array.from({ length: 15 }, (_, i) => id(i + 1)) })
        .success,
    ).toBe(false);
  });
});

describe('analyticsQuerySchema', () => {
  it('defaults to 30 days in UTC and coerces query strings', () => {
    expect(analyticsQuerySchema.parse({})).toEqual({ days: 30, tz: 'UTC' });
    expect(analyticsQuerySchema.parse({ days: '7', tz: 'Asia/Kolkata' })).toEqual({
      days: 7,
      tz: 'Asia/Kolkata',
    });
  });

  it('rejects unsupported periods and unknown timezones', () => {
    expect(analyticsQuerySchema.safeParse({ days: '45' }).success).toBe(false);
    expect(analyticsQuerySchema.safeParse({ days: '0' }).success).toBe(false);
    expect(analyticsQuerySchema.safeParse({ tz: 'Mars/Olympus' }).success).toBe(false);
  });
});
