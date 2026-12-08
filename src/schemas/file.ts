import { z } from 'zod';

export const FILE_KINDS = [
  'image',
  'video',
  'audio',
  'pdf',
  'document',
  'archive',
  'other',
] as const;

export const listFilesQuerySchema = z.object({
  kind: z.enum(FILE_KINDS).optional(),
  q: z.string().trim().max(100).optional(),
  conversationId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(40),
  before: z.iso.datetime().optional(),
});
export type ListFilesQuery = z.infer<typeof listFilesQuerySchema>;

/** Files a message can carry. */
export const MAX_ATTACHMENTS = 10;

/** Human-readable size: 1.2 MB, 830 KB. */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
}
