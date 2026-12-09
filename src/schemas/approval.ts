import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { objectIdSchema } from './common.js';

export const APPROVAL_LIMITS = {
  maxApprovers: 10,
  noteMax: 500,
} as const;

/** Ask one or more people in the conversation to approve something. */
export const createApprovalSchema = z.object({
  text: z
    .string()
    .max(LIMITS.messageMax, `Messages can be up to ${LIMITS.messageMax} characters`)
    .transform((s) => s.replace(/\r\n/g, '\n').trim())
    .refine((s) => s.length > 0, 'Say what needs approving'),
  approverIds: z
    .array(objectIdSchema)
    .min(1, 'Pick at least one approver')
    .max(APPROVAL_LIMITS.maxApprovers, `Pick up to ${APPROVAL_LIMITS.maxApprovers} approvers`),
});
export type CreateApprovalInput = z.infer<typeof createApprovalSchema>;

/** An approver's answer. */
export const decideApprovalSchema = z.object({
  decision: z.enum(['approved', 'declined']),
  note: z
    .string()
    .trim()
    .max(APPROVAL_LIMITS.noteMax, `Notes can be up to ${APPROVAL_LIMITS.noteMax} characters`)
    .optional()
    .transform((v) => (v ? v : undefined)),
});
export type DecideApprovalInput = z.infer<typeof decideApprovalSchema>;
