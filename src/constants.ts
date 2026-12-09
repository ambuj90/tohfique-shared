/** Workspace-level roles, ordered from least to most privileged. */
export const WORKSPACE_ROLES = ['guest', 'member', 'admin', 'owner'] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

/** Returns true when `role` is at least as privileged as `min`. */
export function hasWorkspaceRole(role: WorkspaceRole, min: WorkspaceRole): boolean {
  return WORKSPACE_ROLES.indexOf(role) >= WORKSPACE_ROLES.indexOf(min);
}

export const CONVERSATION_KINDS = ['room', 'dm', 'circle'] as const;
export type ConversationKind = (typeof CONVERSATION_KINDS)[number];

export const ROOM_VISIBILITIES = ['public', 'private'] as const;
export type RoomVisibility = (typeof ROOM_VISIBILITIES)[number];

export const CONVERSATION_MEMBER_ROLES = ['member', 'manager'] as const;
export type ConversationMemberRole = (typeof CONVERSATION_MEMBER_ROLES)[number];

export const NOTIFY_LEVELS = ['default', 'all', 'mentions', 'muted'] as const;
export type NotifyLevel = (typeof NOTIFY_LEVELS)[number];

export const PRESENCE_STATES = ['online', 'away', 'offline'] as const;
export type PresenceState = (typeof PRESENCE_STATES)[number];

export const AVAILABILITY_MODES = ['auto', 'away', 'dnd'] as const;
export type AvailabilityMode = (typeof AVAILABILITY_MODES)[number];

export const THEMES = ['system', 'light', 'dark', 'contrast'] as const;
export type Theme = (typeof THEMES)[number];

export const DENSITIES = ['comfortable', 'cozy', 'compact'] as const;
export type Density = (typeof DENSITIES)[number];

export const NOTIFICATION_TYPES = [
  'mention',
  'dm',
  'thread_reply',
  'room_activity',
  'invite',
  'reminder',
  'approval',
  'meeting',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const LIMITS = {
  nameMax: 80,
  usernameMin: 3,
  usernameMax: 32,
  passwordMin: 8,
  passwordMax: 128,
  bioMax: 280,
  statusTextMax: 100,
  workspaceNameMax: 60,
  roomNameMax: 64,
  topicMax: 250,
  descriptionMax: 1000,
  messageMax: 8000,
  pageSizeDefault: 30,
  pageSizeMax: 100,
} as const;

/** Name of the Socket.IO namespace used for real-time traffic. */
export const REALTIME_NAMESPACE = '/rt';

/** Base path of the versioned REST API. */
export const API_BASE_PATH = '/api/v1';

/** How long a public demo sandbox lives before it is deleted. */
export const DEMO_SANDBOX_HOURS = 24;
