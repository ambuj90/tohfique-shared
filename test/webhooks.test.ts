import { describe, expect, it } from 'vitest';
import { AUDIT_ACTIONS, createWebhookSchema, incomingWebhookSchema, LIMITS } from '../src/index.js';

describe('webhook schemas', () => {
  it('needs a short name', () => {
    expect(createWebhookSchema.parse({ name: '  GitHub  ' }).name).toBe('GitHub');
    expect(createWebhookSchema.safeParse({ name: ' ' }).success).toBe(false);
    expect(createWebhookSchema.safeParse({ name: 'x'.repeat(61) }).success).toBe(false);
  });

  it('accepts text up to the message limit', () => {
    expect(incomingWebhookSchema.parse({ text: ' Build passed ✅ ' }).text).toBe('Build passed ✅');
    expect(incomingWebhookSchema.safeParse({}).success).toBe(false);
    expect(incomingWebhookSchema.safeParse({ text: '' }).success).toBe(false);
    expect(
      incomingWebhookSchema.safeParse({ text: 'a'.repeat(LIMITS.messageMax + 1) }).success,
    ).toBe(false);
  });

  it('audits webhook changes', () => {
    expect(AUDIT_ACTIONS).toContain('webhook.created');
    expect(AUDIT_ACTIONS).toContain('webhook.revoked');
  });
});
