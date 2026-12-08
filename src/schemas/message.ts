import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { objectIdSchema } from './common.js';

/** Client-generated id (e.g. crypto.randomUUID()) used for idempotent sends. */
export const clientIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/, 'Invalid client id');

const messageText = z
  .string()
  .max(LIMITS.messageMax, `Messages can be up to ${LIMITS.messageMax} characters`)
  .transform((s) => s.replace(/\r\n/g, '\n').replace(/\s+$/u, ''));

/** POST /conversations/:id/messages and socket `message:send`. */
export const sendMessageSchema = z
  .object({
    clientId: clientIdSchema,
    text: messageText,
    attachmentIds: z.array(objectIdSchema).max(10).default([]),
    /** Thread root when replying in a thread. */
    parentId: objectIdSchema.nullish().transform((v) => v ?? null),
  })
  .refine((v) => v.text.trim().length > 0 || v.attachmentIds.length > 0, {
    path: ['text'],
    message: 'Write a message first',
  });
export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export const editMessageSchema = z.object({
  text: messageText.refine((t) => t.trim().length > 0, 'A message can’t be empty'),
});
export type EditMessageInput = z.infer<typeof editMessageSchema>;

/**
 * GET /conversations/:id/messages — newest first by default.
 * `before`/`after` page around ids; `around` centres on a message (search jumps).
 */
export const listMessagesQuerySchema = z.object({
  before: objectIdSchema.optional(),
  after: objectIdSchema.optional(),
  around: objectIdSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type ListMessagesQuery = z.infer<typeof listMessagesQuerySchema>;

/** A single emoji or a :shortcode: (custom emoji arrive later). */
export const emojiSchema = z
  .string()
  .trim()
  .min(1)
  .max(32)
  .refine(
    (e) => /^:[a-z0-9_+-]{1,30}:$/.test(e) || /\p{Extended_Pictographic}/u.test(e),
    'Not an emoji',
  );

export const reactionSchema = z.object({ emoji: emojiSchema });
export type ReactionInput = z.infer<typeof reactionSchema>;

export const markReadSchema = z.object({ messageId: objectIdSchema });
export type MarkReadInput = z.infer<typeof markReadSchema>;

/** Mentions found in message text. Usernames are lowercase. */
export interface ParsedMentions {
  usernames: string[];
  here: boolean;
  room: boolean;
}

/**
 * Extracts `@username`, `@here` and `@room`/`@everyone`/`@channel` from text,
 * ignoring emails and anything inside `inline code` or ``` fences.
 */
export function parseMentions(text: string): ParsedMentions {
  const withoutCode = text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
  const usernames = new Set<string>();
  let here = false;
  let room = false;
  const rx = /(^|[^\w@.])@([a-z0-9](?:[a-z0-9._-]{0,30}[a-z0-9])?)/gi;
  for (const m of withoutCode.matchAll(rx)) {
    const name = m[2]!.toLowerCase();
    if (name === 'here') here = true;
    else if (name === 'room' || name === 'everyone' || name === 'channel') room = true;
    else usernames.add(name);
  }
  return { usernames: [...usernames], here, room };
}
