# State

> **Metadata**
> - last-updated-by: execute-feature 2026-12-15 (Hyperdrive + site-config + auth cookies; 1.0.5)
> - last-verified-against-code: 2026-12-15 (QA gate + production live verification complete)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 96, Cloudflare migration. Auth extraction, proxy, cron, build-fix, auth-CORS, Worker Previews, Edge-safe imports, OpenNext build step, Prisma Workers runtime, custom domain, and the production DB/notice/cookie hotfix are done and live on Worker version `4b697242-da35-4903-8c32-7aa06aad7448`.
- **Checkpoint:** `checkpoints/in-progress.md` records the completed `1.0.5` hotfix and live evidence.
- **App version:** `package.json`, both lockfiles, `services/auth/package.json`/lockfile, README, and CHANGELOG at `1.0.5`.
- **DB transport:** Cloudflare Worker uses the `HYPERDRIVE` binding (`wrangler.jsonc` config `c978ed7076ad4aa0947d5049e7de0d54` against the Supabase session pooler). `worker.ts` runs each request inside `AsyncLocalStorage` (`app/lib/db/requestContext.ts`, storage on `globalThis` so the separately bundled Worker and server share it); `app/lib/db/prisma.ts` creates one `PrismaClient` per request when a Hyperdrive connection string is present and keeps the module singleton otherwise (local/Vercel/build). Streamed response bodies close the request client on end/error/cancel.
- **Build pipeline:** `npm run build` runs `opennextjs-cloudflare build`, which invokes `npm run next:build` (`prisma generate && next build --turbopack`) via `open-next.config.ts` `buildCommand` and emits `.open-next/worker.js`. Turbopack is required for Prisma's static WASM chunk.
- **Prisma runtime:** root generator uses `runtime = "cloudflare"` so the query compiler is a static `.wasm` module. The generated client imports `@prisma/client/runtime/wasm-compiler-edge`; `services/auth` keeps the Node runtime.
- **Site notices:** `SITE_NOTICE_CONFIG.defaults.maintenance` is `true` (admin default and restore-to-default also `true`). `/api/site-config` reads via strict `readSiteConfig` and returns `503` with `no-store` when both Redis and Postgres fail; a missing row resolves to the default. The middleware mutation gate stays Redis-only and fail-open.
- **Auth cookies:** `authCookieDomain()` returns `.alongng.com` in production (`AUTH_COOKIE_DOMAIN` override set in `wrangler.jsonc`), used by root and auth-service cookie writers, middleware refresh grace/stale cleanup, and the Google OAuth handshake. Shared policy copies (`lib/config/authSession.ts`, `lib/utils/cookies.ts`) stay byte-identical between root and `services/auth`.
- **Deployment target:** Cloudflare Workers via `@opennextjs/cloudflare` (main app) plus Vercel (`services/auth`). `wrangler.jsonc` binds `alongng.com` with a `routes` custom domain and the `HYPERDRIVE` binding.
- **Worker Previews:** `wrangler.jsonc` has the required `previews: {}` block; production `triggers.crons` stays at the top level because Previews do not support crons or inherit production secrets.
- **Edge-safe imports:** `middleware.ts` and `app/lib/utils/auth.ts` import `jose/jwt/sign` and `jose/jwt/verify`; `app/lib/db/redis.ts` imports `@upstash/redis/cloudflare`.
- **Auth:** 10 bcrypt/OTP route groups live in `services/auth`. Root keeps `google`, `link/status`, `logout`, `me`, `refresh`. `/api/auth/[...path]` proxies same-origin with 503 fail-closed and `jose`; the service uses `jsonwebtoken`.
- **Cron:** `worker.ts` `scheduled` handler calls `/api/cron/process-deletions` with `CRON_SECRET`; `wrangler.jsonc` has `triggers.crons: ["0 2 * * *"]`. Root `vercel.json` cron stays until cutover.
- **Live verification:** 12 repeated rounds over `/api/posts/feed?limit=5`, `/api/site-config`, `/api/blog`, and `/api/health` all returned `200` (0 failures); `/api/site-config` returned `maintenanceMode: true`; `/api/suggestions` without a cookie returned `401` as expected; tail capture had 40 events, all `200 outcome=ok`, no timeouts or hung cancellations. `/api/stats` is a `404` (no such route).
- **Open follow-ups:** verify `/api/suggestions` with a real signed-in browser session; Vercel project settings, auth CI, Worker CPU measurement, preview URL protection, deploy workflows, Node swap implementations, cutover, CI secret-scan job.
- **Next action:** commit the `1.0.5` hotfix (excluding line-ending-only `app/generated` churn), then proceed with the remaining operational follow-ups.
