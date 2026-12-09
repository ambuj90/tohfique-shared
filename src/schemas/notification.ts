import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const listNotificationsQuerySchema = z.object({
  unreadOnly: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  type: z.enum(['mention', 'dm', 'thread_reply', 'reminder', 'approval', 'meeting']).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(30),
  before: z.iso.datetime().optional(),
});
export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;

/** Mark some (ids) or all of a workspace's notifications read. */
export const markNotificationsReadSchema = z
  .object({
    ids: z.array(objectIdSchema).max(100).optional(),
    all: z.boolean().optional(),
  })
  .refine((v) => Boolean(v.ids?.length) !== Boolean(v.all), {
    message: 'Pass either ids or all: true',
  });
export type MarkNotificationsReadInput = z.infer<typeof markNotificationsReadSchema>;

export const presenceIdleSchema = z.object({ idle: z.boolean() });

/** Your own settings for one conversation. */
export const updateMembershipSchema = z
  .object({
    notifyLevel: z.enum(['default', 'all', 'mentions', 'muted']).optional(),
    starred: z.boolean().optional(),
  })
  .refine((v) => v.notifyLevel !== undefined || v.starred !== undefined, {
    message: 'Nothing to update',
  });
export type UpdateMembershipInput = z.infer<typeof updateMembershipSchema>;
