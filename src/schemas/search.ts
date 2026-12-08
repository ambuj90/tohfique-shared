import { z } from 'zod';

export const SEARCH_SCOPES = ['all', 'messages', 'rooms', 'people', 'files'] as const;
export type SearchScope = (typeof SEARCH_SCOPES)[number];

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(200),
  scope: z.enum(SEARCH_SCOPES).default('all'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  /** Opaque cursor from a previous page of message results. */
  cursor: z.string().max(100).optional(),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;

/** Free text plus the modifiers people type into the search box. */
export interface ParsedSearch {
  text: string;
  /** `from:@ada` (usernames, lowercase). */
  from: string[];
  /** `in:#design` (room names) or `in:@ada` (a DM with that person). */
  inRooms: string[];
  inPeople: string[];
  has: Array<'file' | 'link' | 'image' | 'reaction' | 'thread'>;
  before: string | null;
  after: string | null;
  /** `is:thread` replies only. */
  isThread: boolean;
}

const HAS = new Set(['file', 'link', 'image', 'reaction', 'thread']);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Splits `launch from:@priya in:#marketing has:file after:2026-11-01` into
 * free text and filters. Unknown `key:value` pairs stay in the text. Quoted
 * phrases keep their spaces.
 */
export function parseSearchQuery(input: string): ParsedSearch {
  const out: ParsedSearch = {
    text: '',
    from: [],
    inRooms: [],
    inPeople: [],
    has: [],
    before: null,
    after: null,
    isThread: false,
  };
  const words: string[] = [];
  const tokens = input.match(/"[^"]*"|\S+/g) ?? [];
  for (const raw of tokens) {
    const m = /^(from|in|has|before|after|is):(.+)$/i.exec(raw);
    if (!m) {
      words.push(raw);
      continue;
    }
    const key = m[1]!.toLowerCase();
    const value = m[2]!.trim();
    if (key === 'from') out.from.push(value.replace(/^@/, '').toLowerCase());
    else if (key === 'in') {
      if (value.startsWith('@')) out.inPeople.push(value.slice(1).toLowerCase());
      else out.inRooms.push(value.replace(/^#/, '').toLowerCase());
    } else if (key === 'has' && HAS.has(value.toLowerCase()))
      out.has.push(value.toLowerCase() as ParsedSearch['has'][number]);
    else if ((key === 'before' || key === 'after') && DATE.test(value)) out[key] = value;
    else if (key === 'is' && value.toLowerCase() === 'thread') out.isThread = true;
    else words.push(raw);
  }
  out.text = words.join(' ').trim();
  return out;
}
