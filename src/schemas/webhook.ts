import { z } from 'zod';
import { LIMITS } from '../constants.js';

export const WEBHOOK_LIMITS = {
  /** Active webhooks per room. */
  maxPerRoom: 10,
  nameMax: 60,
  /** Messages one webhook may post per minute. */
  perMinute: 30,
} as const;

/** Room managers and workspace admins: add an incoming webhook to a room. */
export const createWebhookSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Give the webhook a name')
    .max(WEBHOOK_LIMITS.nameMax, `Use ${WEBHOOK_LIMITS.nameMax} characters or fewer`),
});
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;

/**
 * What another tool sends to the webhook URL: `{ "text": "…" }`, Markdown as
 * in the composer. @room and @here are ignored for webhook posts.
 */
export const incomingWebhookSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'text is required')
    .max(LIMITS.messageMax, `text must be ${LIMITS.messageMax} characters or fewer`),
});
export type IncomingWebhookInput = z.infer<typeof incomingWebhookSchema>;
