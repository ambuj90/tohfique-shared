import { describe, expect, it } from 'vitest';
import {
  APPROVAL_LIMITS,
  NOTIFICATION_TYPES,
  createApprovalSchema,
  decideApprovalSchema,
} from '../src/index.js';

const id = '64b7f0c2a1b2c3d4e5f60718';

describe('approval schemas', () => {
  it('needs text and 1–10 approvers', () => {
    expect(createApprovalSchema.parse({ text: ' Ship v2? ', approverIds: [id] }).text).toBe(
      'Ship v2?',
    );
    expect(createApprovalSchema.safeParse({ text: 'x', approverIds: [] }).success).toBe(false);
    expect(createApprovalSchema.safeParse({ text: '  ', approverIds: [id] }).success).toBe(false);
    expect(
      createApprovalSchema.safeParse({
        text: 'x',
        approverIds: Array(APPROVAL_LIMITS.maxApprovers + 1).fill(id),
      }).success,
    ).toBe(false);
  });

  it('decisions are approve or decline with an optional note', () => {
    expect(decideApprovalSchema.parse({ decision: 'approved' })).toEqual({ decision: 'approved' });
    expect(decideApprovalSchema.parse({ decision: 'declined', note: ' needs QA ' }).note).toBe(
      'needs QA',
    );
    expect(decideApprovalSchema.parse({ decision: 'declined', note: '  ' }).note).toBeUndefined();
    expect(decideApprovalSchema.safeParse({ decision: 'maybe' }).success).toBe(false);
  });

  it('approvals have their own Inbox type', () => {
    expect(NOTIFICATION_TYPES).toContain('approval');
  });
});
