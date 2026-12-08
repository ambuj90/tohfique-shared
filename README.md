# tohfique-shared

Shared contracts for **Tohfique** ([tohfique.in](https://tohfique.in)): a real-time team communication app.
Both `tohfique-frontend` and `tohfique-backend` import this package, so request validation, response shapes and Socket.IO events are defined once.

| Module         | Contents                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `constants.ts` | Roles, conversation kinds, notify levels, presence states, themes, field limits, API base path |
| `api.ts`       | `{ data, meta }` / `{ error }` envelopes, error codes, cursor-pagination meta, `isApiError()`  |
| `models.ts`    | Public DTOs: `PublicUser`, `SelfUser`, `Workspace`, `Conversation`, `Message`, …               |
| `realtime.ts`  | Typed `ClientToServerEvents` / `ServerToClientEvents`, `SocketData`, room-name helpers         |
| `schemas/`     | Zod 4 schemas (`signupSchema`, `loginSchema`, `objectIdSchema`, `cursorQuerySchema`, …)        |

## Tech stack

TypeScript 5 (ESM, `NodeNext`), Zod 4 (peer dependency), Vitest, ESLint 10, Prettier.

## Installation

The app repos expect the three repositories to be cloned **side by side**:

```bash
mkdir tohfique && cd tohfique
git clone git@github.com:ambuj90/tohfique-shared.git
git clone git@github.com:ambuj90/tohfique-backend.git
git clone git@github.com:ambuj90/tohfique-frontend.git
cd tohfique-shared && npm install   # `prepare` builds dist/
```

The backend and frontend depend on it with `"@tohfique/shared": "file:../tohfique-shared"`.
After changing this package, run `npm run build` (or keep `npm run dev` running) so the apps pick up the new `dist/`.

## Environment variables

None. This package holds no configuration or secrets.

## Development commands

| Command                           | Purpose                                   |
| --------------------------------- | ----------------------------------------- |
| `npm run build`                   | Compile to `dist/` (JS + `.d.ts`)         |
| `npm run dev`                     | Rebuild on change                         |
| `npm run typecheck`               | Type-check sources and tests              |
| `npm run lint` / `npm run format` | ESLint / Prettier                         |
| `npm test`                        | Vitest unit tests for schemas and helpers |

## Production build and deployment

`npm run build` emits `dist/`. Hosted builds (Vercel, Render) need this package available. The deployment phase (Phase 18) switches the dependency to a private GitHub Packages release (`@tohfique/shared@x.y.z`). Until then, CI checks it out next to the app repo.

## API information

See `docs/ARCHITECTURE.md` (sections 6 and 8) for the REST endpoints and socket events these types describe.

## Contribution guidelines

- Treat changes as **contract changes**: update backend and frontend in the same phase.
- Additive changes are preferred. Removing or renaming a field needs a coordinated release.
- Conventional Commits (`feat(realtime): add thread:update payload`).
- `lint`, `typecheck`, `test` and `build` must pass before pushing.
