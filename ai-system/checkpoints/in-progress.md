# In Progress

> **Metadata**
>
> - last-updated-by: resume-session 2026-12-15 (production routing + Prisma Workers fix; 1.0.4)
> - status: No active work

## Active Work

None. The `1.0.4` slice is complete and verified locally: the root Prisma
generator uses `runtime = "cloudflare"` so the query compiler is a static `.wasm`
module (fixing the Workers `Wasm code generation disallowed by embedder` 500),
the Next build uses Turbopack so OpenNext patches the WASM chunk load,
`wrangler.jsonc` binds `alongng.com` through a `routes` custom domain, and the
auth schema-copy guard compares models only. QA passed (tsc 0, lint 0
warnings-only, Jest 126/1339, OpenNext build 0, wrangler dry-run 0).

Production deploy was intentionally not run from this PR branch; it follows the
`main` cutover, then a live smoke test of `/api/posts/feed`.

## Preflight Receipt

- Command: `execute-feature.md`
- Tier: 3 (production deploy + runtime data layer). Targets: `wrangler.jsonc`, `prisma/schema.prisma`, `package.json`, `next.config.mjs`, `open-next.config.ts`, `ai-system/planning/cloudflare-migration.md`.
- Files read: `index/state.md`, `checkpoints/in-progress.md`, `checkpoints/session-log.md`, `planning/cloudflare-migration.md`, `wrangler.jsonc`, `worker.ts`, `package.json`, `next.config.mjs`, `prisma/schema.prisma`, `prisma.config.ts`, `app/lib/db/prisma.ts`, `app/lib/db/redis.ts`, `app/api/posts/feed/route.ts`, `app/api/suggestions/route.ts`, `_central/.github/workflows/opencode-runner.yml`, `app/generated/prisma/internal/class.ts`.
- Environment: Linux headless, Node 24, npm 11. Dependencies restored with root `npm ci` (exit 0). `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are present in the shell.
- Live evidence gathered before edits: `wrangler whoami` succeeds (account `db5ca6855c74503b131adb63993a38cd`); `wrangler deployments list` shows the production Worker `along-app`; `GET https://alongng.com/` = 200; `GET /api/posts/feed` = 500; `GET /api/suggestions` without auth = 401 (expected). `wrangler tail` captured the Prisma WASM `CompileError` and a Redis `error code: 1016` warning (guest cache miss falls through, so Redis is not the 500 cause).
- Plan: (1) add `routes` custom domain; (2) set Prisma generator `runtime = "cloudflare"` and regenerate; (3) build and deploy to production; (4) confirm the route and re-test feed/suggestions; (5) document, bump version, log.
- Gates: `npx tsc --noEmit`, `npm run lint`, `npm run test`, `npm run build`, `wrangler deploy --dry-run`, then a live production smoke test.

### Resumption 2026-12-15 preflight

- Resumed command: `resume-session.md` (PR #273). Files read: `checkpoints/in-progress.md`, `index/state.md`, `planning/task-queue.md`, `checkpoints/session-log.md`, `sync-context.md`, the WIP diff `b986e930`, `package.json`, `prisma/schema.prisma`, `wrangler.jsonc`, `next.config.mjs`, `open-next.config.ts`, `app/lib/db/prisma.ts`, `app/__tests__/config/cloudflareMigration.test.ts`, `app/__tests__/config/authCrossIssuer.test.ts`, `services/auth/prisma/schema.prisma`.
- Environment: root `npm ci` restored dependencies; Node 24, Linux headless. `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` present. No database URL, so no live DB query.
- Plan: resume at build/verify, keep the WIP's Turbopack build (required for Prisma's static WASM), revert nothing material, then document and log.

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

## Runner Interruption (added by CI)
- Tool: opencode. Outcome: cancelled. Time: 2026-12-15T07:31:01Z.
- Work in progress was saved on this branch as a WIP commit. Run: https://github.com/sotonye-dagogo-dev/along-app/actions/runs/49482196213
- Resume with: Execute command: resume-session.md

### Resumption 2026-12-15 (resume-session, PR #273)

- Commands: `resume-session.md`, then mandatory drift check via `sync-context.md`.
- Files read: `checkpoints/in-progress.md`, `checkpoints/session-log.md`, `planning/task-queue.md`, `index/state.md`, `planning/cloudflare-migration.md`, `system-architecture.md`, `index/file-summaries.md`, `index/repo-map.md`, the WIP diff `b986e930`, `package.json`, `prisma/schema.prisma`, `services/auth/prisma/schema.prisma`, `wrangler.jsonc`, `next.config.mjs`, `open-next.config.ts`, `app/lib/db/prisma.ts`, the two touched tests.
- Drift check: `git status` clean at HEAD `b986e930` (the interrupted WIP commit), no foreign commits since the checkpoint. The `routes` block, Prisma `runtime = "cloudflare"`, regenerated client, and auth-schema guard update are present.
- Drift found: the WIP also added `--turbopack` to `dev`/`next:build`/`vercel-build` without a checkpoint note. It is required: the webpack build fails on Prisma's `.wasm?module` import, while the Turbopack build succeeds and OpenNext emits `.open-next/worker.js`. Kept it and documented it. Docs still said `1.0.3` and lacked 1.0.4 rows.
- Environment: root `npm ci`; Node 24, Linux headless. Cloudflare credentials present; no database URL.
- Verification: `npx tsc --noEmit --incremental false` exit 0; `npm run lint` exit 0 (warnings only); full Jest 126 suites / 1339 tests pass; `DIRECT_LOCAL_DB=... NODE_ENV=production npm run build` exit 0 with `.open-next/worker.js`; `npx wrangler deploy --dry-run` exit 0 (26.7 MiB).
- Drift: `minor` (version/metadata/documentation lag). Updated state, plan, queue, indexes, architecture, history, and bump to `1.0.4`. No architecture rewrite, so `update-ai-system.md` was not invoked.
- Deploy: not run from this PR branch; production deploy follows the `main` cutover, then a live `/api/posts/feed` smoke test.

## Runner Interruption (added by CI)
- Tool: opencode. Outcome: cancelled. Time: 2026-12-15T08:55:31Z.
- Work in progress was saved on this branch as a WIP commit. Run: https://github.com/sotonye-dagogo-dev/along-app/actions/runs/49499301669
- Resume with: Execute command: resume-session.md
