# Tohfique — Phase 0: Product & Technical Architecture

> Product name: **Tohfique** (tohfique.in) — team conversations, quietly organised.
> Slack is used only as a functional reference. Tohfique shares none of Slack's name, logo, colours, assets, or layout.

---

## 1. Product requirements

### 1.1 Vision

Tohfique is a real-time workspace for teams to talk in organised spaces ("Rooms"), privately ("Direct" and "Circles"), and in focused side discussions ("Threads"), with search, files, presence and admin controls.

### 1.2 Users and roles

| Role            | Scope          | Can do                                                                               |
| --------------- | -------------- | ------------------------------------------------------------------------------------ |
| Owner           | Workspace      | Everything; transfer ownership; delete the workspace                                 |
| Admin           | Workspace      | Manage members, roles (except owner), rooms, security and notification defaults      |
| Member          | Workspace      | Create and join public rooms, create private rooms, DMs and Circles, post and upload |
| Guest _(later)_ | Specific rooms | Post only in the rooms they were invited to                                          |
| Room manager    | Room           | Rename the room, set topic and description, add and remove members, archive          |

### 1.3 Non-functional requirements

- Message delivery under 300 ms p95 on the same region (Socket.IO, no polling).
- Cursor-paginated history, so infinite scroll stays fast on rooms with 100k+ messages.
- WCAG 2.1 AA: keyboard-first navigation, visible focus, ARIA live region for new messages.
- Security: OWASP Top 10 covered (see §10). Secrets come only from env. No `.env` in git.
- Horizontally scalable sockets via the Socket.IO Redis adapter (enabled in Phase 16/18; one node until then).

---

## 2. Feature list (mapped to phases)

| #   | Area                | Tohfique term            | Key features                                                                                             | Phase |
| --- | ------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------- | ----- |
| 1   | Foundation          | —                        | Repos, tooling, design system, API client, error boundary, toasts, logging                               | 1     |
| 2   | Auth & profile      | Account                  | Sign-up, login, logout, refresh, forgot/reset, email verification, sessions, profile fields              | 2     |
| 3   | Workspaces          | Workspace                | Create, icon, settings, members, roles, invites (link + email), join, leave, switch                      | 3     |
| 4   | Channels            | **Rooms**                | Public/private, create, rename, archive, delete, join, leave, topic, description, members, permissions   | 4     |
| 5   | Real-time messaging | Messages                 | Send, edit, delete, reply, timestamps, avatars, reactions, status, typing, presence, unread, read state  | 5     |
| 6   | DMs                 | **Direct** / **Circles** | 1:1 DM; group DM (Circle) with add/remove, rename, avatar, settings                                      | 6     |
| 7   | Threads & reactions | Threads                  | Replies, unread count, follow/unfollow, notifications, "Threads" inbox                                   | 7     |
| 8   | Files               | Files                    | Upload, preview (image/PDF/video), download, size/type checks, permissions, storage adapter (local → S3) | 8     |
| 9   | Search              | Find                     | Messages, rooms, people, files, conversations; filters; highlights                                       | 9     |
| 10  | Notifications       | **Inbox**                | Mentions, DMs, threads, rooms; preferences: all / mentions / muted / custom                              | 10    |
| 11  | Presence            | Presence                 | Online, away, offline, custom status, last seen, typing; throttled events                                | 11    |
| 12  | Admin               | Control Room             | Settings, members, invites, roles, rooms, permissions, security, notification defaults                   | 12    |
| 13  | Settings            | Preferences              | Profile, account, sessions, notifications, appearance, privacy                                           | 13    |
| 14  | UI redesign         | —                        | Full visual refinement against the Tohfique design system                                                | 14    |
| 15  | Responsive          | —                        | Separate tablet and mobile shells, not a shrunk desktop                                                  | 15    |
| 16  | Perf & security     | —                        | Splitting, virtualisation, indexes, sanitisation, audit                                                  | 16    |
| 17  | Testing             | —                        | Unit, integration, socket, E2E                                                                           | 17    |
| 18  | Deployment          | —                        | Vercel + Render/Railway + Atlas; docs                                                                    | 18    |
| 19  | Final QA            | —                        | 20-step end-to-end journey on 3 breakpoints                                                              | 19    |

---

## 3. Original UI/UX direction

### 3.1 How Tohfique differs from the reference

| Area           | Reference pattern (avoided)                   | Tohfique                                                                                                                                                                                                    |
| -------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation     | Dark vertical sidebar of channels on the left | **Top workspace bar + floating "Dock"**: a narrow icon rail (Home, Inbox, Threads, Find, Files, You), and a separate **collapsible Spaces panel** with Rooms, Direct and Circles as tabs, not one long list |
| Message layout | Flat full-width rows, name above text         | **Bubble cards** grouped by author in 5-minute bursts, own messages right-aligned, with a soft "day ribbon" separator                                                                                       |
| Threads        | Right-hand side panel                         | **Inline expanding thread drawer** under the parent message on desktop; full-screen sheet on mobile                                                                                                         |
| Room info      | Header plus details pane                      | **"Room card"** slides over the conversation, with tabs for About, People, Files and Pins                                                                                                                   |
| Composer       | Toolbar box at the bottom                     | **Floating pill composer** that grows into a card when focused; slash commands and a format popover                                                                                                         |
| Profiles       | Side pane                                     | **Profile popover card** with a banner colour, local time and status ring                                                                                                                                   |
| Admin          | Separate settings site                        | **Control Room**: dashboard tiles plus left section list, inside the app                                                                                                                                    |
| Mobile         | —                                             | Bottom tab bar (Home, Direct, Inbox, Find, You), swipe-back conversation stack                                                                                                                              |

### 3.2 Brand

- **Logo concept:** a lowercase "t" whose crossbar extends into a rounded speech-bubble tail, inside a soft squircle. "Tohfique" echoes _tohfa_ (a gift), so the mark reads as a message handed over. Single-colour mark in tide-600 plus the wordmark "tohfique" set in lowercase.
- **Personality:** calm, warm, focused. The opposite of a busy, saturated chat tool.

### 3.3 Design tokens (Tailwind theme extension)

```ts
// tailwind.config.ts → theme.extend
colors: {
  ink:    { 50:'#F6F7F9',100:'#ECEEF2',200:'#D5D9E1',300:'#B0B7C4',400:'#848DA0',500:'#5F687C',600:'#474F61',700:'#363C4B',800:'#242936',900:'#171A23',950:'#0E1017' },
  tide:   { 50:'#EEFBF8',100:'#D4F5EE',200:'#A9EBDD',300:'#72DAC6',400:'#3DC2AB',500:'#1FA691',600:'#158675',700:'#136B5F',800:'#13554D',900:'#124740' }, // primary (deep teal)
  ember:  { 400:'#FF9B6B',500:'#F97A45',600:'#E05E2A' },   // accent: mentions, unread
  sand:   { 50:'#FBF8F3',100:'#F5EFE4' },                  // warm light surface
  success:'#2F9E6B', warning:'#D99A21', danger:'#D64545', info:'#3A7BD5',
},
fontFamily: {
  sans:    ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],   // UI
  display: ['"Fraunces"', 'Georgia', 'serif'],                   // headings, empty states
  mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],    // code blocks
},
borderRadius: { bubble:'18px', card:'14px', pill:'999px' },
boxShadow: {
  float: '0 8px 24px -8px rgb(23 26 35 / 0.18)',
  dock:  '0 1px 0 rgb(23 26 35 / 0.06), 0 12px 32px -12px rgb(23 26 35 / 0.25)',
},
spacing scale: Tailwind default (4px base); density modes change the message gap (comfortable 12px, cozy 8px, compact 4px)
```

- **Themes:** Light (sand surfaces, ink text), Dark (ink-950 surfaces, tide accents), plus "High contrast". Implemented with CSS variables mapped to Tailwind (`bg-surface`, `text-fg`, `border-line`) so themes switch without re-rendering.
- **Type scale:** 12 / 13 / 15 (body) / 17 / 20 / 24 / 32. Message body 15px, line-height 1.5.
- **Iconography:** Lucide icons, 1.75 stroke, 20px default.
- **Motion:** 150 ms ease-out for popovers, 220 ms spring for drawers; respects `prefers-reduced-motion`.

### 3.4 Navigation structure (routes)

```
/                       → redirect to last workspace or /welcome
/welcome, /login, /signup, /forgot, /reset/:token, /verify/:token
/invite/:code           → accept an invite
/w/:workspaceSlug
  /home                 → overview: unread rooms, recent DMs, mentions
  /r/:roomId            → room conversation (?thread=:messageId opens the drawer)
  /d/:conversationId    → DM or Circle
  /inbox                → notifications (mentions, threads, DMs)
  /threads              → followed threads
  /find?q=&type=&from=&in=&after=&before=
  /files
  /people/:userId
  /control/*            → admin (overview, members, invites, roles, rooms, security, notifications)
/preferences/*          → profile, account, sessions, notifications, appearance, privacy
/workspaces/new
```

---

## 4. Application architecture

```
┌───────────────── Browser (tohfique-frontend) ─────────────────┐
│ React 18 + TS + Vite + Tailwind                              │
│  Router ─ Pages/Layouts ─ Features ─ Components              │
│  TanStack Query (server state) │ Zustand (UI/session state)  │
│  api client (axios, refresh interceptor) │ socket client     │
└───────────────┬───────────────────────────────┬─────────────┘
          HTTPS REST /api/v1             WSS Socket.IO /rt
┌───────────────┴───────────────────────────────┴─────────────┐
│ tohfique-backend: Node 20 + Express + TS + Socket.IO           │
│  routes → middleware (auth, rbac, validate, rateLimit)       │
│        → controllers → services → repositories (Mongoose)    │
│  realtime/ (namespaces, rooms, handlers, emit helpers)       │
│  storage/ adapter (local | s3)   mail/ adapter (console|smtp)│
│  logger (pino) │ config (zod-validated env)                  │
└───────┬───────────────────┬──────────────────────┬──────────┘
   MongoDB Atlas      Redis (Phase 16+:     Object storage
   (Mongoose)         socket adapter,       (local disk → S3)
                      rate-limit store)
```

**Key decisions**

- **Vite** rather than CRA (faster builds, ESM).
- **Zod** shared schemas for request validation and frontend form validation. They live in `tohfique-shared` so both sides agree on types.
- **Services own business rules.** Controllers stay thin. Socket handlers call the same services as REST, so there's one source of truth.
- **Writes go through REST, fan-out through sockets.** Sending a message is `POST /messages` (validated, persisted, idempotent with `clientId`), then the server emits `message:new`. A socket-only `message:send` is also accepted for latency, but it calls the same service.
- **IDs:** Mongo ObjectIds. **Pagination:** cursor-based (`before=<messageId>`), never offset, for messages.

---

## 5. Database schema plan (MongoDB / Mongoose)

All collections: `createdAt`, `updatedAt` (timestamps), and `deletedAt: Date|null` where soft delete applies.

| Collection              | Key fields                                                                                                                                                                                                                                                                                                     | Indexes                                                                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **users**               | email (unique, lowercased), username (unique), passwordHash, name, avatarUrl, bio, timezone, emailVerifiedAt, status {emoji, text, expiresAt}, availability (`auto`/`away`/`dnd`), lastSeenAt, preferences {theme, density, fontSize, notifications{…}, privacy{showPresence, profileVisibility}}, deletedAt   | `{email:1}` u, `{username:1}` u, text(name, username)                                                                                                               |
| **sessions**            | userId, refreshTokenHash, family (rotation chain), userAgent, ip, expiresAt, revokedAt, lastUsedAt                                                                                                                                                                                                             | `{userId:1}`, `{refreshTokenHash:1}` u, TTL on `expiresAt`                                                                                                          |
| **authTokens**          | userId, type (`verify_email`/`reset_password`), tokenHash, expiresAt, usedAt                                                                                                                                                                                                                                   | TTL `expiresAt`, `{tokenHash:1}` u                                                                                                                                  |
| **workspaces**          | name, slug (unique), iconUrl, ownerId, settings {allowPublicInvites, defaultRoomIds, allowedEmailDomains[], messageEditWindowMins, fileMaxMb}, deletedAt                                                                                                                                                       | `{slug:1}` u                                                                                                                                                        |
| **workspaceMembers**    | workspaceId, userId, role (`owner`/`admin`/`member`/`guest`), displayName?, joinedAt, deactivatedAt                                                                                                                                                                                                            | `{workspaceId:1,userId:1}` u, `{userId:1}`                                                                                                                          |
| **invites**             | workspaceId, email?, code (unique), role, invitedBy, maxUses, uses, expiresAt, revokedAt                                                                                                                                                                                                                       | `{code:1}` u, `{workspaceId:1,email:1}`                                                                                                                             |
| **conversations**       | workspaceId, kind (`room`/`dm`/`circle`), name?, slug?, topic, description, visibility (`public`/`private`; rooms), avatarUrl?, createdBy, archivedAt, deletedAt, dmKey (sorted userIds; dm only), lastMessageAt, lastMessageId                                                                                | `{workspaceId:1,kind:1,slug:1}` u (partial: room), `{workspaceId:1,dmKey:1}` u (partial: dm), `{workspaceId:1,lastMessageAt:-1}`, text(name, topic, description)    |
| **conversationMembers** | conversationId, workspaceId, userId, role (`manager`/`member`), notifyLevel (`all`/`mentions`/`muted`/`default`), lastReadMessageId, lastReadAt, unreadCount, mentionCount, starred, joinedAt, leftAt                                                                                                          | `{conversationId:1,userId:1}` u, `{userId:1,workspaceId:1}`                                                                                                         |
| **messages**            | workspaceId, conversationId, authorId, clientId (idempotency), text, richText (AST), mentions {userIds[], here, room}, attachmentIds[], parentId (thread root or null), thread {replyCount, lastReplyAt, participantIds[]}, reactions [{emoji, userIds[], count}], editedAt, deletedAt, type (`user`/`system`) | `{conversationId:1,_id:-1}`, `{parentId:1,_id:1}`, `{authorId:1,clientId:1}` u, `{workspaceId:1,createdAt:-1}`, text(text) _(Atlas Search in Phase 9 if available)_ |
| **threadSubscriptions** | messageId (root), userId, conversationId, lastReadReplyId, unreadCount, muted                                                                                                                                                                                                                                  | `{userId:1,unreadCount:-1}`, `{messageId:1,userId:1}` u                                                                                                             |
| **files**               | workspaceId, uploaderId, conversationId, messageId?, storage (`local`/`s3`), key, originalName, mimeType, sizeBytes, width?, height?, durationSec?, thumbnailKey?, scanStatus, deletedAt                                                                                                                       | `{workspaceId:1,createdAt:-1}`, `{conversationId:1}`, text(originalName)                                                                                            |
| **notifications**       | workspaceId, userId, type (`mention`/`dm`/`thread_reply`/`room_activity`/`invite`), actorId, conversationId, messageId, readAt                                                                                                                                                                                 | `{userId:1,readAt:1,createdAt:-1}`, TTL 90d                                                                                                                         |
| **auditLogs**           | workspaceId, actorId, action, targetType, targetId, meta, ip                                                                                                                                                                                                                                                   | `{workspaceId:1,createdAt:-1}`                                                                                                                                      |

**Notes**

- Reactions are embedded (bounded), and threads are counters on the root plus a `parentId` on replies.
- Unread counts are denormalised on `conversationMembers`. They're incremented in the message service and reset on `message:read`.
- Permission checks always resolve **workspace membership first, then conversation membership**. This is the main guard against broken access control.

---

## 6. API structure (REST, `/api/v1`)

Response envelope: `{ data, meta? }` on success; `{ error: { code, message, details? } }` on failure. Lists use `?limit=&cursor=`.

| Area              | Endpoints                                                                                                                                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth**          | `POST /auth/signup` · `POST /auth/login` · `POST /auth/logout` · `POST /auth/refresh` · `POST /auth/forgot-password` · `POST /auth/reset-password` · `POST /auth/verify-email` · `POST /auth/resend-verification`                                                                                    |
| **Me / Users**    | `GET/PATCH /me` · `PATCH /me/password` · `PATCH /me/email` · `PUT /me/status` · `PATCH /me/preferences` · `POST /me/avatar` · `GET /me/sessions` · `DELETE /me/sessions/:id` · `GET /users/:id`                                                                                                      |
| **Workspaces**    | `GET/POST /workspaces` · `GET/PATCH/DELETE /workspaces/:wid` · `POST /workspaces/:wid/icon` · `POST /workspaces/:wid/leave` · `GET /workspaces/:wid/members` · `PATCH/DELETE /workspaces/:wid/members/:uid`                                                                                          |
| **Invites**       | `GET/POST /workspaces/:wid/invites` · `DELETE /workspaces/:wid/invites/:id` · `GET /invites/:code` · `POST /invites/:code/accept`                                                                                                                                                                    |
| **Rooms**         | `GET/POST /workspaces/:wid/rooms` · `GET /workspaces/:wid/rooms/browse` · `GET/PATCH/DELETE /rooms/:rid` · `POST /rooms/:rid/archive` · `POST /rooms/:rid/unarchive` · `POST /rooms/:rid/join` · `POST /rooms/:rid/leave` · `GET/POST /rooms/:rid/members` · `PATCH/DELETE /rooms/:rid/members/:uid` |
| **DMs & Circles** | `GET /workspaces/:wid/conversations?kind=dm,circle` · `POST /workspaces/:wid/dms` (find-or-create by userIds) · `POST /workspaces/:wid/circles` · `PATCH /circles/:cid` · `POST/DELETE /circles/:cid/members/:uid`                                                                                   |
| **Messages**      | `GET /conversations/:cid/messages?before=&after=&around=` · `POST /conversations/:cid/messages` · `PATCH/DELETE /messages/:mid` · `PUT/DELETE /messages/:mid/reactions/:emoji` · `GET /messages/:mid/replies` · `POST /conversations/:cid/read`                                                      |
| **Threads**       | `GET /workspaces/:wid/threads` · `PUT/DELETE /messages/:mid/subscription`                                                                                                                                                                                                                            |
| **Files**         | `POST /workspaces/:wid/files` (multipart) · `GET /files/:fid` · `GET /files/:fid/download` (signed or streamed after an auth check) · `DELETE /files/:fid` · `GET /workspaces/:wid/files`                                                                                                            |
| **Search**        | `GET /workspaces/:wid/search?q=&type=messages                                                                                                                                                                                                                                                        | rooms | people | files&from=&in=&after=&before=&fileType=` |
| **Notifications** | `GET /workspaces/:wid/notifications` · `POST /notifications/read` · `PATCH /conversations/:cid/notify`                                                                                                                                                                                               |
| **Admin**         | `GET /workspaces/:wid/admin/overview` · `PATCH /workspaces/:wid/admin/settings` · `GET /workspaces/:wid/admin/audit`                                                                                                                                                                                 |
| **Health**        | `GET /health` · `GET /ready`                                                                                                                                                                                                                                                                         |

Docs: an OpenAPI 3.1 spec generated from the Zod schemas (`zod-to-openapi`), served at `/api/docs` in non-production.

---

## 7. Authentication architecture

- **Passwords:** argon2id (fallback bcrypt 12). Minimum 8 characters, checked against a common-password list.
- **Access token:** JWT (HS256 to start, RS256-ready), 15 min, held **in memory only** on the client and sent as `Authorization: Bearer`.
- **Refresh token:** random 256-bit opaque value in an **httpOnly, Secure, SameSite=Lax cookie** scoped to `/api/v1/auth`, 30 days. Stored hashed in `sessions`. **Rotation on every refresh with reuse detection**: if an old token is reused, the whole family is revoked.
- **CSRF:** the refresh/logout cookie endpoints need the `X-Requested-With` header and a strict CORS origin allow-list.
- **Email verification and reset:** single-use hashed tokens (24 h / 1 h). Mail goes through an adapter (console in dev, SMTP/Resend in prod).
- **Sessions UI:** list devices, revoke one, or revoke all others.
- **Rate limits:** login and forgot-password 5/min per IP+email; signup 10/hour per IP; general API 300/min per user; uploads 30/min.
- **Socket auth:** the client connects with `auth: { token }` (access JWT). On expiry the server emits `auth:expired`, the client refreshes and calls `socket.auth = …; socket.connect()`.
- **Authorisation:** `requireAuth` → `requireWorkspaceRole(min)` → `requireConversationAccess(mode)` middleware, plus service-level re-checks.

---

## 8. Socket.IO event architecture

**Namespace:** `/rt`. **Rooms:** `user:{userId}`, `ws:{workspaceId}`, `conv:{conversationId}`, `thread:{messageId}` (joined when a thread drawer opens).

On connect, the server verifies the JWT, joins `user:` plus all `ws:` rooms the user belongs to, and joins `conv:` rooms for the active workspace's memberships. Payloads are typed in `tohfique-shared/realtime.ts`.

| Direction | Event                                         | Payload                                                      | Notes                                                                |
| --------- | --------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------- |
| C→S       | `workspace:focus`                             | `{workspaceId}`                                              | Joins that workspace's conv rooms and leaves others (limits fan-out) |
| C→S       | `conversation:open` / `conversation:close`    | `{conversationId}`                                           | Marks the conversation as active for read state and typing           |
| C→S       | `message:send`                                | `{conversationId, clientId, text, attachmentIds, parentId?}` | Ack `{ok, message}`; same service as REST                            |
| S→C       | `message:new`                                 | `Message`                                                    | To `conv:`; thread replies also go to `thread:` and update the root  |
| S→C       | `message:update`                              | `{id, text, editedAt}`                                       |                                                                      |
| S→C       | `message:delete`                              | `{id, conversationId}`                                       | Soft delete; the UI shows a tombstone                                |
| C→S / S→C | `message:reaction`                            | `{messageId, emoji, op:'add'                                 | 'remove'}`/`{messageId, reactions}`                                  |     |
| C→S       | `typing:start` / `typing:stop`                | `{conversationId, parentId?}`                                | Client throttles to 1 per 3 s; server auto-expires after 6 s         |
| S→C       | `typing:update`                               | `{conversationId, parentId?, userIds[]}`                     | Aggregated, sent to `conv:` except the sender                        |
| C→S       | `message:read`                                | `{conversationId, messageId}`                                | Debounced 1 s on the client                                          |
| S→C       | `unread:update`                               | `{conversationId, unreadCount, mentionCount}`                | To `user:` only (synced across tabs and devices)                     |
| S→C       | `thread:update`                               | `{rootId, replyCount, lastReplyAt, participantIds}`          |                                                                      |
| C→S       | `presence:heartbeat`                          | `{}`                                                         | Every 45 s; idle 10 min → `away`                                     |
| S→C       | `presence:update`                             | `{userId, state, status?, lastSeenAt}`                       | **Only on change**, to `ws:` rooms; batched every 2 s                |
| S→C       | `conversation:upsert` / `conversation:remove` | `Conversation` / `{id}`                                      | Created, renamed, archived, membership changed                       |
| S→C       | `member:update`                               | `{workspaceId, userId, role}`                                |                                                                      |
| S→C       | `notification:new`                            | `Notification`                                               | To `user:`                                                           |
| S→C       | `auth:expired`                                | `{}`                                                         |                                                                      |

Reliability: client `clientId` gives idempotency plus optimistic UI. On reconnect, the client refetches `messages?after=lastSeenId` for open conversations, so no messages are lost.

---

## 9. Frontend architecture

```
src/
  app/            # App.tsx, providers (QueryClient, Router, Theme, Socket), routes.tsx
  layouts/        # AuthLayout, AppShell (TopBar + Dock + SpacesPanel + Main), ControlLayout, MobileShell
  pages/          # route-level components (lazy-loaded)
  features/
    auth/ workspaces/ rooms/ direct/ messages/ threads/ files/
    search/ inbox/ presence/ admin/ preferences/
      ├─ api.ts        # query/mutation hooks (TanStack Query)
      ├─ components/
      ├─ hooks/
      └─ types.ts
  components/ui/  # Button, Input, Avatar, Badge, Popover, Dialog, Sheet, Tabs, Tooltip, Skeleton, EmptyState, Toast, Menu
  hooks/          # useDebounce, useMediaQuery, useHotkeys, useIntersection
  services/       # http.ts (axios + refresh interceptor), socket.ts, storage.ts
  store/          # zustand: session, ui (panels, theme, density), realtime (typing, presence maps)
  lib/            # queryKeys, dayjs setup, markdown → safe AST renderer, cn()
  types/  utils/  styles/
```

- **Server state:** TanStack Query only. Socket events write into the query cache (`setQueryData` / `invalidateQueries`). There's no duplicate store.
- **Message list:** `useInfiniteQuery` (cursor), virtualised with `@tanstack/react-virtual` (Phase 16), keeping the scroll anchored when older pages load.
- **Rich text:** a small markdown subset parsed to an AST and rendered as React elements. **No `dangerouslySetInnerHTML`** (XSS).
- **Accessibility:** Radix UI primitives (unstyled) under Tohfique's own Tailwind styling.
- **Testing:** Vitest + Testing Library, MSW for API mocks, Playwright for E2E.

### Backend layout

```
src/
  config/ (env.ts zod-validated, cors, constants)
  loaders/ (express, mongo, socket, logger)
  modules/
    auth/ users/ workspaces/ invites/ conversations/ messages/ threads/
    files/ search/ notifications/ presence/ admin/ audit/
      ├─ *.routes.ts  *.controller.ts  *.service.ts  *.model.ts  *.schema.ts  *.test.ts
  realtime/ (index.ts, auth.ts, rooms.ts, handlers/*.ts, emit.ts)
  middleware/ (requireAuth, rbac, validate, rateLimit, errorHandler, requestId)
  lib/ (jwt, hash, storage/{local,s3}, mail/{console,smtp}, pagination, errors)
  app.ts  server.ts
tests/ (integration with mongodb-memory-server, socket tests with socket.io-client)
```

---

## 10. Security checklist (applies from Phase 1; audited in Phase 16)

- Helmet, strict CORS allow-list, `express.json({limit:'1mb'})`, `express-mongo-sanitize`, Zod on every input.
- Object-level authorisation on every route and socket handler (the workspace → conversation membership chain).
- File uploads: MIME sniffing (`file-type`), extension allow-list, size limits, randomised storage keys, `Content-Disposition: attachment` for non-previewable types, never served from the API origin as HTML.
- Logs never contain tokens, passwords or full emails (pino redaction).
- `.env` git-ignored, with `.env.example` committed. Secret scanning on via GitHub.

---

## 11. Repository structure

| Repo (private)      | Purpose                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tohfique-frontend` | Vite React app                                                                                                                                                            |
| `tohfique-backend`  | Express + Socket.IO API                                                                                                                                                   |
| `tohfique-shared`   | Zod schemas, TypeScript types, socket event contracts, published as a private GitHub Packages npm package (`@tohfique/shared`), or consumed via a git dependency to start |

Each repo gets: README, `.env.example`, `.gitignore`, ESLint (typescript-eslint), Prettier, Husky + lint-staged, a GitHub Actions CI workflow (lint → test → build), Conventional Commits.

---

## 12. Development roadmap

| Phase | Deliverable                                    | Exit criteria                                                                                          |
| ----- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 0     | This document                                  | Name, owner/org and architecture approved                                                              |
| 1     | Repos + scaffolding + design system primitives | `lint`, `test`, `build` pass in CI on all repos                                                        |
| 2     | Auth & profile                                 | Signup → verify → login → refresh → reset → logout tested end-to-end                                   |
| 3     | Workspaces & invites                           | Create, invite, join, switch, leave, with role checks tested                                           |
| 4     | Rooms                                          | CRUD, archive, membership, permissions                                                                 |
| 5     | Real-time messaging                            | Two browsers exchange, edit and delete messages and reactions live; typing, unread and read state work |
| 6     | Direct & Circles                               | 1:1 find-or-create, group management                                                                   |
| 7     | Threads                                        | Drawer, counts, subscriptions, notifications                                                           |
| 8     | Files                                          | Upload, preview, download, permission tests; storage adapter                                           |
| 9     | Search                                         | All five types, filters, highlighting, indexed                                                         |
| 10    | Inbox / notifications                          | Preferences honoured per conversation                                                                  |
| 11    | Presence                                       | Throttled, multi-tab correct                                                                           |
| 12    | Control Room                                   | Admin flows plus audit log                                                                             |
| 13    | Preferences                                    | All settings persist and apply live                                                                    |
| 14    | Visual refinement                              | Design review against tokens                                                                           |
| 15    | Responsive shells                              | Mobile, tablet and desktop flows                                                                       |
| 16    | Perf & security audit                          | Checklist §10 signed off; Lighthouse ≥ 90                                                              |
| 17    | Test suites                                    | Coverage ≥ 70% on services; E2E happy paths                                                            |
| 18    | Deployment                                     | Live staging URLs; deploy docs                                                                         |
| 19    | Final QA                                       | 20-step journey passes on 3 breakpoints                                                                |

Each phase ends with lint, test and build, then a Conventional Commit (e.g. `feat(auth): add refresh-token rotation`) and a push to the matching private repo.
