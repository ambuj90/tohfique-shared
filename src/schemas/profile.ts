import { z } from 'zod';
import { AVAILABILITY_MODES, DENSITIES, LIMITS, NOTIFY_LEVELS, THEMES } from '../constants.js';
import { displayNameSchema, passwordSchema, timezoneSchema, usernameSchema } from './common.js';

/** PATCH /me — any subset of editable profile fields. */
export const updateProfileSchema = z
  .object({
    name: displayNameSchema,
    username: usernameSchema,
    bio: z.string().trim().max(LIMITS.bioMax, `Use at most ${LIMITS.bioMax} characters`),
    timezone: timezoneSchema,
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/** Preset lifetimes for a custom status. `null` = until cleared. */
export const STATUS_DURATIONS = ['30m', '1h', '4h', 'today', 'week', null] as const;
export type StatusDuration = (typeof STATUS_DURATIONS)[number];

/** PUT /me/status — set or clear (empty emoji and text) the custom status. */
export const setStatusSchema = z.object({
  emoji: z.string().trim().max(16).nullable().default(null),
  text: z
    .string()
    .trim()
    .max(LIMITS.statusTextMax, `Use at most ${LIMITS.statusTextMax} characters`)
    .nullable()
    .default(null),
  duration: z.enum(['30m', '1h', '4h', 'today', 'week']).nullable().default(null),
});
export type SetStatusInput = z.infer<typeof setStatusSchema>;

/** PUT /me/availability — manual presence override. */
export const setAvailabilitySchema = z.object({ availability: z.enum(AVAILABILITY_MODES) });
export type SetAvailabilityInput = z.infer<typeof setAvailabilitySchema>;

/** PATCH /me/password — requires the current password. */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password').max(128),
    newPassword: passwordSchema,
    signOutOtherSessions: z.boolean().default(true),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ['newPassword'],
    message: 'Choose a password different from the current one',
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/** PATCH /me/preferences — deep-partial update of preferences. */
export const updatePreferencesSchema = z
  .object({
    theme: z.enum(THEMES),
    density: z.enum(DENSITIES),
    fontScale: z.number().min(0.85).max(1.3),
    notifications: z
      .object({
        desktop: z.boolean(),
        sound: z.boolean(),
        defaultLevel: z.enum(NOTIFY_LEVELS).exclude(['default']),
        dms: z.boolean(),
        threads: z.boolean(),
      })
      .partial(),
    privacy: z
      .object({
        showPresence: z.boolean(),
        profileVisibility: z.enum(['workspace', 'contacts']),
      })
      .partial(),
  })
  .partial();
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;

/** Accepted avatar formats and size limit (bytes). */
export const AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
