import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { emailSchema, slugSchema } from './common.js';

const workspaceName = z
  .string()
  .trim()
  .min(2, 'Use at least 2 characters')
  .max(LIMITS.workspaceNameMax, `Use at most ${LIMITS.workspaceNameMax} characters`);

/** Slugs that would collide with app routes or look official. */
export const RESERVED_WORKSPACE_SLUGS = [
  'app',
  'api',
  'admin',
  'new',
  'settings',
  'help',
  'support',
  'tohfique',
  'www',
  'invite',
  'login',
  'signup',
] as const;

export const workspaceSlugSchema = slugSchema.refine(
  (s) => !(RESERVED_WORKSPACE_SLUGS as readonly string[]).includes(s),
  'This address is reserved',
);

/** POST /workspaces — slug is derived from the name when omitted. */
export const createWorkspaceSchema = z.object({
  name: workspaceName,
  slug: workspaceSlugSchema.optional(),
});
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;

const domainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^(?=.{3,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/, 'Enter a domain like company.com');

/** PATCH /workspaces/:id — admins only. */
export const updateWorkspaceSchema = z
  .object({
    name: workspaceName,
    slug: workspaceSlugSchema,
    settings: z
      .object({
        allowMemberInvites: z.boolean(),
        allowedEmailDomains: z.array(domainSchema).max(20),
        messageEditWindowMins: z.number().int().min(0).max(10_080),
        fileMaxMb: z.number().int().min(1).max(1024),
        aiAnswers: z.boolean(),
      })
      .partial(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;

/** Roles that can be granted through invites or role changes (never owner). */
export const ASSIGNABLE_ROLES = ['member', 'admin'] as const;
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

/** POST /workspaces/:id/invites — omit emails for a shareable link. */
export const createInviteSchema = z.object({
  emails: z.array(emailSchema).max(50).optional(),
  role: z.enum(ASSIGNABLE_ROLES).default('member'),
  /** Link invites only: how many people can use it. */
  maxUses: z.number().int().min(1).max(1000).default(25),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});
export type CreateInviteInput = z.infer<typeof createInviteSchema>;

export const updateMemberRoleSchema = z.object({ role: z.enum(ASSIGNABLE_ROLES) });
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;

export const transferOwnershipSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id'),
});
export type TransferOwnershipInput = z.infer<typeof transferOwnershipSchema>;

export const inviteCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/, 'Invalid invite code');

export const memberQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  role: z.enum(['owner', 'admin', 'member', 'guest']).optional(),
});
export type MemberQuery = z.infer<typeof memberQuerySchema>;
