import { describe, expect, it } from 'vitest';
import { AI_LIMITS, askSchema, updateWorkspaceSchema } from '../src/index.js';

describe('ask schemas', () => {
  it('trims and bounds questions', () => {
    expect(askSchema.parse({ question: '  When is the launch?  ' }).question).toBe(
      'When is the launch?',
    );
    expect(askSchema.safeParse({ question: 'hi' }).success).toBe(false);
    expect(askSchema.safeParse({ question: 'x'.repeat(AI_LIMITS.questionMax + 1) }).success).toBe(
      false,
    );
  });

  it('lets admins switch AI answers on or off', () => {
    expect(updateWorkspaceSchema.parse({ settings: { aiAnswers: true } }).settings?.aiAnswers).toBe(
      true,
    );
    expect(updateWorkspaceSchema.safeParse({ settings: { aiAnswers: 'yes' } }).success).toBe(false);
  });
});
