# In Progress

> **Metadata**
>
> - last-updated-by: resume-session 2026-12-14 (resumed interrupted WIP PR #270; verified Worker Previews and Edge-safe imports)
> - status: No active work

## Active Work

None. The 2026-12-14 `1.0.2` slice is complete and verified: `wrangler.jsonc`
has the required `previews: {}` block (production cron unchanged), and the
Edge-safe imports use `jose/jwt/sign`, `jose/jwt/verify`, and
`@upstash/redis/cloudflare`. The regression tests pass and `cf:build` logs no
Edge Runtime warnings.

The prior 2026-12-14 slice is complete and verified: build-time packages are
reclassified into `dependencies` for both the root app and `services/auth`, the
auth service has an env-driven CORS fallback, and the guard tests pass. The
second Sprint 96 implementation slice remains complete: all 10 bcrypt/OTP route
groups live in `services/auth` with their transitive libs, the same-origin
`/api/auth/[...path]` proxy, the internal admin resend-verification endpoint,
the `jose` swap with cross-issuer tests, and the Worker `scheduled` cron handler
with `triggers.crons`.

The first slice remains complete: OpenNext adapter scaffolding, Workers build
exclusion, DB-backed blog source, ISR, PWA allowlist with logout purge and v8
bump, the `services/auth` scaffold, `.gitleaks.toml`, em-dash cleanup, and the
`1.0.0` baseline.

Still pending, in order: re-run the Cloudflare build to confirm the preview
deploy, Vercel project setup, auth CI, Worker CPU measurement, preview
protection, deploy workflows, Node swap implementations (Cloudinary, web-push,
Sentry), cutover, and the CI secret-scan job (needs a maintainer token with
`workflows` permission). The root `vercel.json` cron stays until cutover.
Details are in `planning/cloudflare-migration.md` section 10.

## Preflight Receipt

- Command: `execute-feature.md`
- Tier: 3 (multi-file feature). Target: `planning/cloudflare-migration.md` Sprint 96 auth extraction.
- Files read: `index/state.md`, `planning/task-queue.md`, `planning/cloudflare-migration.md`, `memory/project-decisions.md`, `checkpoints/session-log.md`, `checkpoints/in-progress.md`, `package.json`, `jest.config.js`, `next.config.mjs`, auth routes and helpers, `services/auth/*`.
- Install: `npm ci` at the root (1746 packages), then `npm install` in `services/auth` (612 packages) to create its lockfile.
- Baseline before edits: root `npx tsc --noEmit` exit 0; targeted auth suites pass after the Jest/`jose` setup fix.
- Files written: the auth service lib, app, Prisma, config, and lockfile. Also the auth proxy, `worker.ts`, the token helper, auth callers, the admin route, `wrangler.jsonc`, `vercel.json`, env and ignore files, tests, and the ai-system docs listed in the session log.
- Verification: root `npx tsc --noEmit` exit 0; `npm run lint` exit 0 (warnings only); full Jest 125 suites / 1326 tests pass; `npm run build` exit 0; `npm run cf:build` exit 0; `wrangler deploy --dry-run` exit 0 (27.9 MiB uncompressed, under 64 MiB). Auth service `tsc --noEmit` exit 0 and `next build` exit 0.
- Environment: Linux headless, Node with npm. No Cloudflare or Vercel credentials and no database. Deploy steps not attempted.

### Resumption 2026-12-13 (resume-session)

- Commands: `resume-session.md`, then mandatory drift check via `sync-context.md`.
- Files read: `checkpoints/in-progress.md`, `checkpoints/session-log.md`, `planning/task-queue.md`, `index/state.md`, `system-architecture.md`, `testing/qa-profile.md`.
- Drift check: `git status` clean; HEAD `718b87ae` is the WIP commit and no foreign commits exist. Checkpoint claims match code: the proxy, 10 service routes, `worker.ts`, internal endpoint, and Prisma schema copy are present; root `app/lib/utils/auth.ts` uses `jose`.
- Environment: restored with root `npm ci` (dependencies were absent).
- Verification: `npx tsc --noEmit` exit 0; targeted auth/cloudflare suites 8/8, 70/70 pass. Full run previously recorded 125/1326.
- Drift: `minor` (documentation only). Fixed `system-architecture.md` stale "pending" list and metadata; checked the completed auth contract test row in `task-queue.md`. No code changes.

### Resumption 2026-12-14 (resume-session)

- Commands: `resume-session.md`, then mandatory drift check via `sync-context.md`.
- Files read: `checkpoints/in-progress.md`, `checkpoints/session-log.md`, `planning/task-queue.md`, `index/state.md`, `planning/cloudflare-migration.md` section 10, `package.json`, the WIP diff, `services/auth/lib/cors.ts`, `services/auth/middleware.ts`, `app/__tests__/config/authCors.test.ts`.
- Drift check: `git status` clean at HEAD `622e9ac7` (the interrupted WIP commit). The build-time dependency reclassification, CORS fallback, guard test, and plan/changelog updates are present. Both lockfiles match their `package.json`.
- Drift found: the new `authCors` test failed because its hardcoded-domain guard scanned doc comments that name `.vercel.app`. A fresh `tsc` also surfaced a pre-existing `Buffer.toString("base64")` narrowing error in `scripts/lib/dbTransfer/codec.ts` that a stale `.tsbuildinfo` had hidden.
- Environment: restored with root `npm ci` (1746 packages); Node 24, Linux headless, no database or deploy credentials.
- Verification: `npx tsc --noEmit --incremental false` exit 0; `npm run lint` exit 0 (warnings only); full Jest 126 suites / 1332 tests pass; production-install reproduction (`npm ci --omit=dev`, then `DIRECT_LOCAL_DB=... NODE_ENV=production npm run cf:build`) exit 0. The auth service also passes `npm ci --omit=dev` then `npm run typecheck`.
- Drift: `minor` (unverified WIP test, pre-existing type error, missing final docs). No architecture change, so `update-ai-system.md` was not invoked.

## Runner Interruption (added by CI)
- Tool: opencode. Outcome: cancelled. Time: 2026-12-13T20:39:32Z.
- Work in progress was saved on this branch as a WIP commit. Run: https://github.com/sotonye-dagogo-dev/along-app/actions/runs/49154857106
- Resume with: Execute command: resume-session.md

## Runner Interruption (added by CI)
- Tool: opencode. Outcome: cancelled. Time: 2026-12-14T13:44:38Z.
- Work in progress was saved on this branch as a WIP commit. Run: https://github.com/sotonye-dagogo-dev/along-app/actions/runs/49293444439
- Resume with: Execute command: resume-session.md

## Runner Interruption (added by CI)
- Tool: opencode. Outcome: cancelled. Time: 2026-12-14T20:25:25Z.
- Work in progress was saved on this branch as a WIP commit. Run: https://github.com/sotonye-dagogo-dev/along-app/actions/runs/49379839241
- Resume with: Execute command: resume-session.md

### Resumption 2026-12-14 (resume-session, PR #270)

- Commands: `resume-session.md`, then mandatory drift check via `sync-context.md`.
- Files read: `checkpoints/in-progress.md`, `checkpoints/session-log.md`, `planning/task-queue.md`, `index/state.md`, `planning/cloudflare-migration.md` section 10, the WIP diff (`dab8ffc3`), `wrangler.jsonc`, `middleware.ts`, `app/lib/utils/auth.ts`, `app/lib/db/redis.ts`, the two touched tests, and the `jose` / `@upstash/redis` export maps.
- Drift check: `git status` clean at HEAD `dab8ffc3` (the interrupted WIP commit). The version `1.0.2` bump (both `package.json`, both lockfiles, README, CHANGELOG), the `previews: {}` block, the `jose` subpath imports, the `@upstash/redis/cloudflare` import, and the three new regression assertions are present. Both lockfiles match their `package.json`.
- Drift found: documentation only. `index/state.md` still named version `1.0.1` and the old "read the Cloudflare build log" next action; `index/file-summaries.md` and `index/repo-map.md` lacked the `1.0.2` entries. No code drift.
- Environment: restored with root `npm ci` (1746 packages) and `npm ci` in `services/auth` (612 packages); Node 24, Linux headless, no database or deploy credentials.
- Verification: `npx tsc --noEmit --incremental false` exit 0; `npx next lint` exit 0 (warnings only); full Jest 126 suites / 1335 tests pass; `DIRECT_LOCAL_DB=... NODE_ENV=production npm run cf:build` exit 0 with no Edge Runtime / `CompressionStream` / `process.version` warnings; `npx wrangler deploy --dry-run` exit 0 (27.9 MiB); `services/auth` `npm run typecheck` exit 0.
- Drift: `minor` (documentation only). No architecture change, so `update-ai-system.md` was not invoked.
