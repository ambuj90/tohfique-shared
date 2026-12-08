import { describe, expect, it } from 'vitest';
import { formatBytes, parseSearchQuery, searchQuerySchema } from '../src/index.js';

describe('parseSearchQuery', () => {
  it('separates modifiers from free text', () => {
    const p = parseSearchQuery(
      'launch "release notes" from:@Priya in:#marketing in:@rahul has:file after:2026-11-01',
    );
    expect(p.text).toBe('launch "release notes"');
    expect(p.from).toEqual(['priya']);
    expect(p.inRooms).toEqual(['marketing']);
    expect(p.inPeople).toEqual(['rahul']);
    expect(p.has).toEqual(['file']);
    expect(p.after).toBe('2026-11-01');
    expect(p.before).toBeNull();
  });

  it('keeps unknown or malformed modifiers as text', () => {
    const p = parseSearchQuery('url:http has:everything before:yesterday is:thread');
    expect(p.text).toBe('url:http has:everything before:yesterday');
    expect(p.isThread).toBe(true);
  });

  it('validates the request', () => {
    expect(searchQuerySchema.parse({ q: ' hi ' })).toMatchObject({
      q: 'hi',
      scope: 'all',
      limit: 20,
    });
    expect(searchQuerySchema.safeParse({ q: '' }).success).toBe(false);
  });

  it('formats byte sizes', () => {
    expect(formatBytes(1023)).toBe('1023 B');
    expect(formatBytes(15 * 1024 * 1024)).toBe('15 MB');
  });
});
