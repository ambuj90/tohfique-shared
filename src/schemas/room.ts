import { z } from 'zod';
import { LIMITS, ROOM_VISIBILITIES } from '../constants.js';
import { objectIdSchema } from './common.js';

/** Room names are free text ("Launch plans"); the URL-safe slug is derived. */
export const roomNameSchema = z
  .string()
  .trim()
  .min(1, 'Give the room a name')
  .max(LIMITS.roomNameMax, `Use at most ${LIMITS.roomNameMax} characters`)
  .refine((v) => /[\p{L}\p{N}]/u.test(v), 'Include at least one letter or number');

const topicSchema = z
  .string()
  .trim()
  .max(LIMITS.topicMax, `Use at most ${LIMITS.topicMax} characters`);
const descriptionSchema = z
  .string()
  .trim()
  .max(LIMITS.descriptionMax, `Use at most ${LIMITS.descriptionMax} characters`);

/** POST /workspaces/:id/rooms */
export const createRoomSchema = z.object({
  name: roomNameSchema,
  visibility: z.enum(ROOM_VISIBILITIES).default('public'),
  topic: topicSchema.default(''),
  description: descriptionSchema.default(''),
  /** Extra members to add at creation (required to see a private room). */
  memberIds: z.array(objectIdSchema).max(500).default([]),
});
export type CreateRoomInput = z.infer<typeof createRoomSchema>;

/** PATCH /rooms/:id */
export const updateRoomSchema = z
  .object({ name: roomNameSchema, topic: topicSchema, description: descriptionSchema })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;

export const addRoomMembersSchema = z.object({
  userIds: z.array(objectIdSchema).min(1, 'Pick at least one person').max(500),
});
export type AddRoomMembersInput = z.infer<typeof addRoomMembersSchema>;

export const setRoomMemberRoleSchema = z.object({ role: z.enum(['member', 'manager']) });
export type SetRoomMemberRoleInput = z.infer<typeof setRoomMemberRoleSchema>;

export const browseRoomsQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  includeArchived: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});
export type BrowseRoomsQuery = z.infer<typeof browseRoomsQuerySchema>;

/** Accept a shared room invite into one of your workspaces (you must be its admin). */
export const acceptSharedRoomSchema = z.object({
  workspaceId: objectIdSchema,
});
export type AcceptSharedRoomInput = z.infer<typeof acceptSharedRoomSchema>;

/** Share invite codes: url-safe, fixed length. */
export const sharedRoomCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{20,64}$/);
