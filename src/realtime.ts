import type { PresenceState } from './constants.js';
import type {
  AppNotification,
  Conversation,
  Message,
  PublicUser,
  Reaction,
  ThreadSummary,
  UserStatus,
  WorkspaceDetail,
  CallState,
} from './models.js';

/**
 * Socket.IO contracts for the `/rt` namespace.
 * Use with `Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>`
 * and `Socket<ServerToClientEvents, ClientToServerEvents>` on the client.
 */

export type Ack<T = undefined> = (
  result: { ok: true; data?: T } | { ok: false; error: { code: string; message: string } },
) => void;

export interface SendMessagePayload {
  conversationId: string;
  clientId: string;
  text: string;
  attachmentIds?: string[];
  parentId?: string | null;
}

export interface ClientToServerEvents {
  'workspace:focus': (payload: { workspaceId: string }, ack?: Ack) => void;
  /** This tab has been idle (no input) for a while, or became active again. */
  'presence:idle': (payload: { idle: boolean }) => void;
  'conversation:open': (payload: { conversationId: string }, ack?: Ack) => void;
  'conversation:close': (payload: { conversationId: string }) => void;
  'message:send': (payload: SendMessagePayload, ack: Ack<Message>) => void;
  'message:reaction': (
    payload: { messageId: string; emoji: string; op: 'add' | 'remove' },
    ack?: Ack,
  ) => void;
  'message:read': (payload: { conversationId: string; messageId: string }, ack?: Ack) => void;
  'typing:start': (payload: { conversationId: string; parentId?: string | null }) => void;
  'typing:stop': (payload: { conversationId: string; parentId?: string | null }) => void;
  'presence:heartbeat': () => void;
  ping: (ack: Ack<{ serverTime: string }>) => void;
}

export interface ServerToClientEvents {
  'session:ready': (payload: { userId: string; socketId: string }) => void;
  'auth:expired': () => void;
  'message:new': (message: Message) => void;
  /** An edited message (full copy so mentions stay in sync). */
  'message:update': (message: Message) => void;
  'message:delete': (payload: {
    id: string;
    conversationId: string;
    parentId: string | null;
  }) => void;
  'message:reaction': (payload: {
    messageId: string;
    conversationId: string;
    reactions: Reaction[];
  }) => void;
  'typing:update': (payload: {
    conversationId: string;
    parentId: string | null;
    userIds: string[];
  }) => void;
  'unread:update': (payload: {
    conversationId: string;
    unreadCount: number;
    mentionCount: number;
  }) => void;
  'thread:update': (payload: { rootId: string; conversationId: string } & ThreadSummary) => void;
  /** Your unread count for one followed thread changed (sent to your own tabs). */
  'thread:unread': (payload: {
    rootId: string;
    conversationId: string;
    workspaceId: string;
    unreadCount: number;
  }) => void;
  /** A notification for you (mention, Direct message, thread reply). */
  'notification:new': (payload: { notification: AppNotification; unreadCount: number }) => void;
  /** Your unread notification count changed (read elsewhere). */
  'notification:count': (payload: { workspaceId: string; unreadCount: number }) => void;
  /** Someone's public profile changed (name, avatar, status). */
  'user:update': (user: PublicUser) => void;
  'presence:update': (
    updates: Array<{
      userId: string;
      state: PresenceState;
      status?: UserStatus;
      lastSeenAt: string | null;
    }>,
  ) => void;
  /** A call in a conversation started, changed (people joined/left) or ended (call null). */
  'call:update': (payload: { conversationId: string; call: CallState | null }) => void;
  'conversation:upsert': (conversation: Conversation) => void;
  'conversation:remove': (payload: { id: string; workspaceId: string }) => void;
  /** A member joined, changed role, or left (role null). */
  'member:update': (payload: { workspaceId: string; userId: string; role: string | null }) => void;
  /** Workspace renamed/updated; sent to all members. */
  'workspace:upsert': (workspace: Omit<WorkspaceDetail, 'role'>) => void;
  /** You lost access (removed, left, or the workspace was deleted). */
  'workspace:remove': (payload: {
    workspaceId: string;
    reason: 'removed' | 'left' | 'deleted';
  }) => void;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface InterServerEvents {}

export interface SocketData {
  userId: string;
  sessionId: string;
  activeWorkspaceId: string | null;
}

/** Room-name helpers so client and server agree on naming. */
export const rtRoom = {
  user: (userId: string) => `user:${userId}`,
  workspace: (workspaceId: string) => `ws:${workspaceId}`,
  conversation: (conversationId: string) => `conv:${conversationId}`,
  thread: (messageId: string) => `thread:${messageId}`,
} as const;
