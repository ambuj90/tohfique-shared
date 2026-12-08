import type {
  AvailabilityMode,
  ConversationKind,
  ConversationMemberRole,
  Density,
  NotifyLevel,
  PresenceState,
  RoomVisibility,
  Theme,
  WorkspaceRole,
} from './constants.js';

/**
 * Public data-transfer shapes sent over REST and Socket.IO.
 * Dates are ISO-8601 strings; ids are ObjectId hex strings.
 */

export interface UserStatus {
  emoji: string | null;
  text: string | null;
  expiresAt: string | null;
}

export interface PublicUser {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  bio: string;
  timezone: string;
  status: UserStatus;
  presence?: PresenceState;
  lastSeenAt?: string | null;
}

export interface UserPreferences {
  theme: Theme;
  density: Density;
  fontScale: number;
  notifications: {
    desktop: boolean;
    sound: boolean;
    defaultLevel: Exclude<NotifyLevel, 'default'>;
    dms: boolean;
    threads: boolean;
  };
  privacy: {
    showPresence: boolean;
    profileVisibility: 'workspace' | 'contacts';
  };
}

export interface SelfUser extends PublicUser {
  email: string;
  emailVerified: boolean;
  availability: AvailabilityMode;
  preferences: UserPreferences;
  createdAt: string;
}

/** Returned by signup, login and refresh. The refresh token travels as an httpOnly cookie. */
export interface AuthResult {
  accessToken: string;
  /** Seconds until the access token expires. */
  expiresIn: number;
  user: SelfUser;
}

/** A signed-in device, as listed in account settings. */
export interface SessionInfo {
  id: string;
  current: boolean;
  userAgent: string;
  /** Human-friendly label such as "Chrome on macOS". */
  device: string;
  ip: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  iconUrl: string | null;
  ownerId: string;
  createdAt: string;
}

export interface WorkspaceSettings {
  allowMemberInvites: boolean;
  allowedEmailDomains: string[];
  messageEditWindowMins: number;
  fileMaxMb: number;
}

/** A workspace as seen by one of its members. */
export interface WorkspaceDetail extends Workspace {
  settings: WorkspaceSettings;
  memberCount: number;
  /** The caller's own role. */
  role: WorkspaceRole;
}

export interface WorkspaceMembership {
  workspace: Workspace;
  role: WorkspaceRole;
  joinedAt: string;
  memberCount: number;
}

export interface WorkspaceMemberInfo {
  user: PublicUser & { email?: string };
  role: WorkspaceRole;
  joinedAt: string;
}

export interface InviteInfo {
  id: string;
  code: string;
  url: string;
  email: string | null;
  role: WorkspaceRole;
  uses: number;
  maxUses: number;
  expiresAt: string;
  createdAt: string;
  invitedBy: { id: string; name: string } | null;
}

/** Public preview shown on the invite landing page (no member data leaked). */
export interface InvitePreview {
  workspace: { name: string; slug: string; iconUrl: string | null; memberCount: number };
  role: WorkspaceRole;
  invitedBy: string | null;
  email: string | null;
  status: 'valid' | 'expired' | 'revoked' | 'used_up';
}

export interface Conversation {
  id: string;
  workspaceId: string;
  kind: ConversationKind;
  name: string | null;
  slug: string | null;
  topic: string;
  description: string;
  visibility: RoomVisibility | null;
  avatarUrl: string | null;
  memberIds?: string[];
  archivedAt: string | null;
  lastMessageAt: string | null;
  createdAt: string;
}

export interface ConversationMembershipState {
  conversationId: string;
  role: ConversationMemberRole;
  notifyLevel: NotifyLevel;
  unreadCount: number;
  mentionCount: number;
  lastReadMessageId: string | null;
  starred: boolean;
}

export interface Reaction {
  emoji: string;
  userIds: string[];
  count: number;
}

export interface Attachment {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
}

export interface ThreadSummary {
  replyCount: number;
  lastReplyAt: string | null;
  participantIds: string[];
}

export interface Message {
  id: string;
  clientId: string | null;
  workspaceId: string;
  conversationId: string;
  authorId: string;
  type: 'user' | 'system';
  text: string;
  mentions: { userIds: string[]; here: boolean; room: boolean };
  attachments: Attachment[];
  parentId: string | null;
  thread: ThreadSummary | null;
  reactions: Reaction[];
  editedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
}
