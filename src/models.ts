import type {
  AvailabilityMode,
  ConversationKind,
  ConversationMemberRole,
  Density,
  NotificationType,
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
  /** True for a temporary public-demo visitor (sandboxed, deleted after a day). */
  isDemo: boolean;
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
  /** Admins opt in: lets members ask questions answered from their readable messages. */
  aiAnswers: boolean;
}

/** Whether "Ask" can be used right now in a workspace, for the caller. */
export interface AskStatus {
  /** The server has an AI provider key. */
  configured: boolean;
  /** An admin turned AI answers on for this workspace. */
  enabled: boolean;
  /** Questions the caller has left today (UTC). */
  remainingToday: number;
  /**
   * False while the AI provider is refusing requests for an account reason
   * (no credit, revoked key), so the app can say so instead of failing.
   * Missing from older servers: treat as available.
   */
  available?: boolean;
}

/** A message an answer was based on. */
export interface AskSource {
  /** The number used in the answer, e.g. [2]. */
  n: number;
  messageId: string;
  conversationId: string;
  conversationKind: ConversationKind;
  /** Room or circle name; null for DMs. */
  conversationName: string | null;
  rootId: string | null;
  authorId: string;
  createdAt: string;
  excerpt: string;
}

/** A message you scheduled to post later (once or repeating). Only you see it. */
export interface ScheduledMessage {
  id: string;
  workspaceId: string;
  conversationId: string;
  conversationKind: ConversationKind;
  /** Room or circle name; null for DMs. */
  conversationName: string | null;
  text: string;
  /** When it posts next. */
  sendAt: string;
  repeat: 'none' | 'daily' | 'weekdays' | 'weekly';
  timezone: string;
  lastSentAt: string | null;
  /** Why it stopped (e.g. you can no longer post there); null while active. */
  pausedReason: string | null;
  createdAt: string;
}

/** A huddle (audio first) or meeting (video first). Both can share screens. */
export type CallMode = 'huddle' | 'meeting';

/** A live call in a conversation. */
export interface CallState {
  conversationId: string;
  mode: CallMode;
  startedBy: string;
  startedAt: string;
  /** People in the call right now. */
  participantIds: string[];
}

/** What the app needs to connect to a call. The token is short-lived and for this call only. */
export interface CallJoin {
  /** LiveKit server URL (wss://…). */
  url: string;
  token: string;
  call: CallState;
}

/** Calls in a workspace: whether they're set up, and which are live (that you can see). */
export interface WorkspaceCalls {
  configured: boolean;
  active: CallState[];
}

/** An AI summary of a thread or of unread messages. Not stored. */
export interface AiSummary {
  kind: 'thread' | 'catch_up';
  /** Plain text: a few short "- " bullet lines. Empty when there was nothing to summarise. */
  summary: string;
  /** Messages read to write it. */
  messageCount: number;
  /** Time span covered, or null when there was nothing to summarise. */
  from: string | null;
  to: string | null;
  /** False when there was nothing to summarise (the AI provider was not called). */
  summarised: boolean;
  remainingToday: number;
}

export interface AskAnswer {
  /** Plain text with [n] references to `sources`. */
  answer: string;
  /** Only the sources the answer cites, in order of first use. */
  sources: AskSource[];
  /** False when nothing relevant was found (the AI provider was not called). */
  answered: boolean;
  remainingToday: number;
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
  /** Guest invites: the rooms they'll join. */
  rooms?: Array<{ id: string; name: string }>;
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

/** A room in a list: the room plus the caller's membership state (null if not joined). */
/** A workspace a shared room is connected to. */
export interface SharedWorkspace {
  id: string;
  name: string;
  /** The workspace that owns the room (it created it and can't be disconnected). */
  isHost: boolean;
}

export interface RoomSummary extends Conversation {
  kind: 'room';
  memberCount: number;
  isDefault: boolean;
  membership: ConversationMembershipState | null;
  /**
   * Set when the room is shared between workspaces: every connected
   * workspace, host first. Null (or missing on older servers) when not shared.
   */
  shared?: SharedWorkspace[] | null;
}

/** A one-time code that lets another workspace's admin connect to a room. */
export interface SharedRoomInvite {
  code: string;
  expiresAt: string;
}

/** What someone sees before accepting a shared room invite. */
export interface SharedRoomInvitePreview {
  roomName: string;
  roomTopic: string;
  hostWorkspaceName: string;
  expiresAt: string;
  /** The room's own workspace: it can't be connected to its own room. Missing on older servers. */
  hostWorkspaceId?: string;
  /** Workspaces already connected to the room. Missing on older servers. */
  connectedWorkspaceIds?: string[];
}

/** The result of accepting: where the room now lives for the accepting workspace. */
export interface SharedRoomAccepted {
  roomId: string;
  workspaceId: string;
  workspaceSlug: string;
}

/** Full room view with the caller's permissions resolved by the server. */
export interface RoomDetail extends RoomSummary {
  createdBy: string;
  permissions: {
    canPost: boolean;
    canEdit: boolean;
    /** Add people: any member of a public room; managers/admins for private rooms. */
    canAddMembers: boolean;
    /** Remove people or change managers. */
    canManageMembers: boolean;
    canArchive: boolean;
    canDelete: boolean;
    canLeave: boolean;
    /** Create share invites and disconnect workspaces (host workspace admins). Missing on older servers. */
    canShare?: boolean;
    /**
     * Workspace ids the caller may disconnect: all partners for host admins,
     * their own workspace for a partner's admins.
     */
    canDisconnect?: string[];
  };
}

/**
 * A Direct conversation (1:1, or yourself for notes) or a Circle (small group).
 * `members` are the *other* participants; `name` is set only for named circles.
 */
export interface DirectSummary extends Conversation {
  kind: 'dm' | 'circle';
  members: PublicUser[];
  /** True for the 1:1 with yourself ("Notes to self"). */
  isSelf: boolean;
  membership: ConversationMembershipState | null;
  /** False when the other person left the workspace (read-only). */
  canPost: boolean;
  createdBy: string;
}

export interface RoomMemberInfo {
  user: PublicUser;
  role: ConversationMemberRole;
  joinedAt: string;
}

export interface Reaction {
  emoji: string;
  userIds: string[];
  count: number;
}

export type FileKind = 'image' | 'video' | 'audio' | 'pdf' | 'document' | 'archive' | 'other';

export interface Attachment {
  id: string;
  kind: FileKind;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
}

/** A shared file in the workspace Files view. */
export interface WorkspaceFile extends Attachment {
  uploaderId: string;
  conversationId: string;
  messageId: string;
  createdAt: string;
}

export interface ThreadSummary {
  replyCount: number;
  lastReplyAt: string | null;
  participantIds: string[];
}

/** Structured payload of system messages (joins, renames, …), rendered by the client. */
export interface SystemEvent {
  event:
    | 'room_created'
    | 'joined'
    | 'left'
    | 'added'
    | 'removed'
    | 'renamed'
    | 'topic_changed'
    | 'description_changed'
    | 'archived'
    | 'unarchived'
    | 'circle_created'
    | 'shared_connected'
    | 'shared_disconnected';
  data?: Record<string, string | string[] | null>;
}

export interface Message {
  id: string;
  /** Present when type === 'system'. */
  system?: SystemEvent;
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
  /** Set when an integration posted the message (e.g. an incoming webhook). */
  via?: MessageVia | null;
  /** Set when the message is an approval request. */
  approval?: ApprovalInfo | null;
  /** Set when the message is a scheduled meeting. */
  meeting?: MeetingInfo | null;
}

/** A meeting scheduled in a conversation. Joining uses the conversation's call. */
export interface MeetingInfo {
  title: string;
  startsAt: string;
  durationMins: number;
  /** People invited (others in the conversation). */
  inviteeIds: string[];
  cancelledAt: string | null;
}

export type ApprovalStatus = 'pending' | 'approved' | 'declined' | 'withdrawn';

/** An approval request on a message: any named approver decides; the first decision is final. */
export interface ApprovalInfo {
  approverIds: string[];
  status: ApprovalStatus;
  decidedBy: string | null;
  decidedAt: string | null;
  /** Optional note from the person who decided. */
  note: string | null;
}

/** The integration that posted a message. `authorId` is the person who set it up. */
export interface MessageVia {
  kind: 'webhook';
  id: string;
  name: string;
}

/** An incoming webhook for a room. The secret URL is shown only once, when created. */
export interface IncomingWebhook {
  id: string;
  conversationId: string;
  name: string;
  /** Last 4 characters of the secret, to tell webhooks apart. */
  tokenHint: string;
  createdBy: string;
  createdAt: string;
  lastUsedAt: string | null;
  useCount: number;
}

/** Returned once on creation: the webhook and its secret path. */
export interface IncomingWebhookCreated {
  webhook: IncomingWebhook;
  /** Path under the API origin, e.g. `/api/v1/hooks/whk_…`. Keep it secret. */
  path: string;
}

/** The caller's relationship to one thread. */
export interface ThreadState {
  following: boolean;
  muted: boolean;
  unreadCount: number;
  lastReadReplyId: string | null;
}

/** A followed thread in the Threads inbox. */
export interface ThreadListItem {
  root: Message;
  /** The newest replies (up to 2), oldest first. */
  latestReplies: Message[];
  conversation: {
    id: string;
    kind: ConversationKind;
    /** Room name, circle name, or null for DMs (client derives the title). */
    name: string | null;
    visibility: RoomVisibility | null;
  };
  state: ThreadState;
}

/** A message search hit with where it was said. */
export interface MessageSearchHit {
  message: Message;
  conversation: {
    id: string;
    kind: ConversationKind;
    name: string | null;
    visibility: RoomVisibility | null;
  };
}

export interface SearchResults {
  messages: MessageSearchHit[];
  /** Pass back as `cursor` for more message results; null when there are none. */
  nextCursor: string | null;
  rooms: RoomSummary[];
  people: PublicUser[];
  files: WorkspaceFile[];
  /** Profiles referenced by the message hits. */
  users: PublicUser[];
}

/** An item in your Inbox. */
/** A personal reminder about a message ("Remind me in 1 hour"). Only its owner sees it. */
export interface MessageReminder {
  id: string;
  workspaceId: string;
  conversationId: string;
  conversationKind: ConversationKind;
  /** Room or circle name; null for DMs. */
  conversationName: string | null;
  messageId: string;
  /** Thread root when the message is a reply. */
  rootId: string | null;
  /** Who wrote the message. */
  authorId: string;
  /** Plain-text excerpt; empty when the message was deleted. */
  preview: string;
  messageDeleted: boolean;
  remindAt: string;
  /** When it went off; null while upcoming. */
  firedAt: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  workspaceId: string;
  conversationId: string;
  conversationKind: ConversationKind;
  /** Room or circle name; null for DMs (derive from the actor). */
  conversationName: string | null;
  messageId: string;
  /** Thread root when the message is a reply. */
  rootId: string | null;
  actorId: string;
  /** Plain-text excerpt of the message. */
  preview: string;
  readAt: string | null;
  createdAt: string;
}

export const AUDIT_ACTIONS = [
  'workspace.updated',
  'workspace.icon_changed',
  'workspace.ownership_transferred',
  'member.role_changed',
  'member.removed',
  'invite.created',
  'invite.revoked',
  'room.archived',
  'room.unarchived',
  'room.deleted',
  'room.member_removed',
  'message.moderated',
  'webhook.created',
  'webhook.revoked',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** One admin-visible record of a sensitive change. */
export interface AuditEntry {
  id: string;
  action: AuditAction;
  actorId: string;
  targetType: 'workspace' | 'member' | 'invite' | 'room' | 'message' | 'webhook' | null;
  targetId: string | null;
  /** Small, non-sensitive details (e.g. the new role, changed setting names). */
  meta: Record<string, unknown>;
  createdAt: string;
}

/** Workspace activity at a glance (admins). */
export interface WorkspaceStats {
  members: { total: number; admins: number; guests: number; activeLast7d: number };
  rooms: { total: number; public: number; private: number; archived: number };
  messages: { last7d: number; last30d: number; perDay: Array<{ date: string; count: number }> };
  files: { count: number; bytes: number };
  topRooms: Array<{ id: string; name: string; messages: number }>;
}

/**
 * Advanced workspace analytics for admins. Aggregate counts only: never message
 * content, and never per-person figures.
 */
export interface WorkspaceAnalytics {
  range: { days: number; from: string; to: string; tz: string };
  /** Totals for the selected period, with the same-length period before it for comparison. */
  summary: {
    messages: number;
    messagesPrev: number;
    activeMembers: number;
    activeMembersPrev: number;
    /** Average number of members who sent at least one message per day. */
    avgDailyActive: number;
    reactions: number;
    filesShared: number;
  };
  perDay: Array<{ date: string; messages: number; activeMembers: number }>;
  /** heatmap[day][hour]: messages by weekday (0 = Sunday) and hour, in `range.tz`. */
  heatmap: number[][];
  /** Where conversations happen: message counts by conversation kind. */
  channels: { rooms: number; direct: number; circles: number };
  threads: { replies: number; activeThreads: number; avgRepliesPerThread: number };
  /** Busiest rooms in the period, with the previous period for a trend. */
  topRooms: Array<{ id: string; name: string; messages: number; messagesPrev: number }>;
  files: Array<{ kind: string; count: number; bytes: number }>;
}
