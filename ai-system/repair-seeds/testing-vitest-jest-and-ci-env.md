# Testing, Typechecking, Windows Scripts & Container Build Traps

- **Source Project(s):** `along-app`, `harvesthub-reboot`, `homewolves`, `hr-id-card-automata`, `convorchestrate`
- **Keywords:** ESM Jest, uncrypto, Request is not defined, ERR_INVALID_URL, .next/types TS6053, Windows npm, @lukeed/ms, Docker workspace

## Symptom

1. Jest fails on ESM-only dependencies (e.g., `uncrypto`, `nanoid`) or throws `ReferenceError: Request is not defined` / `localStorage.getItem is not a function` in `jsdom`.
2. Vitest tests fail with `ERR_INVALID_URL` when client code fetches relative `/api/...` URLs.
3. `tsc --noEmit` fails with `TS6053: File '.next/types/...' not found` when run concurrently with or before `next build` finishes, OR fails because a Next.js `page.tsx` exports non-route helper functions.
4. `package.json` scripts fail on Windows (`NODE_ENV=test ...` or non-portable shell chaining), or Turborepo v2 errors on legacy `pipeline` key in `turbo.json`.
5. Docker runtime container crashes with `Cannot find module '<transitive-dep>'` inside pnpm/npm nested monorepo workspaces.

## Root Cause

1. ESM-only packages aren't transformed by default Jest CJS config; Fetch/Storage globals differ between Node, `jsdom`, and Vitest (`happy-dom` / relative URL resolution).
2. Next.js `page.tsx` / `route.ts` modules forbid arbitrary named exports; `.next/types` only exists after typegen/build completes.
3. Inline `VAR=val` env syntax works in POSIX shells, not Windows `cmd`/`powershell`; Turborepo v2 renamed `pipeline` -> `tasks`.
4. Docker multi-stage `COPY` copied only workspace `node_modules` without hoisted root `.pnpm`/transitive packages.

## Fix

1. Stub ESM-only side-effect packages at the service seam and unit-test pure helpers directly; provide full `Storage`/`Request` polyfills or mock `fetch` in test setup; normalize relative `/api` URLs against `http://localhost` in test fetchers.
2. Move shared helper functions out of Next.js `page.tsx`/`route.ts` files into `lib/`; run `next typegen` (or sequential `next build && tsc --noEmit`) before typechecking.
3. Use `cross-env` and portable npm scripts for Windows + Linux parity; update `turbo.json` `pipeline` -> `tasks`.
4. For monorepo Docker images, use `pnpm deploy --prod` / `next output: "standalone"` / full hoisted `node_modules` copy so transitive dependencies resolve at runtime.

## How to Verify

- Run `npm test`, `npm run typecheck`, and `npm run build` sequentially from a clean `.next` directory.
- Boot the built Docker container locally and hit `/api/health` to verify zero `MODULE_NOT_FOUND` startup crashes.

## Prevention

- Keep Next.js route/page files thin (exports restricted to framework conventions).
- Verify CI and Windows local dev scripts both use cross-platform wrappers.
