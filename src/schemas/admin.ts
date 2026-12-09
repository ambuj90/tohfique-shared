import { z } from 'zod';
import { timezoneSchema } from './common.js';

export const auditQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.iso.datetime().optional(),
  action: z.string().max(60).optional(),
});
export type AuditQuery = z.infer<typeof auditQuerySchema>;

/** Periods (in days) the analytics view supports. */
export const ANALYTICS_PERIODS = [7, 30, 90] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

export const analyticsQuerySchema = z.object({
  days: z.coerce
    .number()
    .int()
    .refine((d): d is AnalyticsPeriod => (ANALYTICS_PERIODS as readonly number[]).includes(d), {
      message: 'Choose 7, 30 or 90 days',
    })
    .default(30),
  /** IANA timezone used for the per-day series and the weekly heatmap. */
  tz: timezoneSchema.default('UTC'),
});
export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
