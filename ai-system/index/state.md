# State

> **Metadata**
> - last-updated-by: execute-feature 2026-12-15 (Prisma Workers runtime + custom domain; 1.0.4)
> - last-verified-against-code: 2026-12-15 (tsc 0, lint 0 warnings-only, jest 126/1339, builds and wrangler dry-run 0)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 96, Cloudflare migration. Auth extraction, proxy, cron, build-fix, auth-CORS, Worker Previews, Edge-safe imports, OpenNext build step, Prisma Workers runtime, and the custom-domain route are done.
- **Checkpoint:** `checkpoints/in-progress.md` reset to idle. The `1.0.4` Prisma + routing slice is verified locally; the production deploy follows the `main` cutover.
- **App version:** `package.json`, both lockfiles, `services/auth/package.json`/lockfile, README, and CHANGELOG at `1.0.4`.
- **Build pipeline:** `npm run build` runs `opennextjs-cloudflare build`, which invokes `npm run next:build` (`prisma generate && next build --turbopack`) via `open-next.config.ts` `buildCommand` and emits `.open-next/worker.js`. Turbopack is required for Prisma's static WASM chunk.
- **Prisma runtime:** root generator uses `runtime = "cloudflare"` so the query compiler is a static `.wasm` module (Workers forbids runtime WASM compilation). The generated client imports `@prisma/client/runtime/wasm-compiler-edge`; `services/auth` keeps the Node runtime.
- **Deployment target:** Cloudflare Workers via `@opennextjs/cloudflare` (main app) plus Vercel (`services/auth`). `wrangler.jsonc` binds `alongng.com` with a `routes` custom domain. Local build is about 26.7 MiB uncompressed under the 64 MiB limit.
- **Worker Previews:** `wrangler.jsonc` has the required `previews: {}` block; production `triggers.crons` stays at the top level because Previews do not support crons or inherit production secrets.
- **Edge-safe imports:** `middleware.ts` and `app/lib/utils/auth.ts` import `jose/jwt/sign` and `jose/jwt/verify`; `app/lib/db/redis.ts` imports `@upstash/redis/cloudflare`.
- **Build fix:** build-time packages (Tailwind/PostCSS, TypeScript, Prisma, Wrangler, needed `@types`) are in `dependencies` for root and `services/auth`. `npm ci --omit=dev` then `cf:build` passes.
- **Auth:** 10 bcrypt/OTP route groups live in `services/auth`. Root keeps `google`, `link/status`, `logout`, `me`, `refresh`. `/api/auth/[...path]` proxies same-origin with 503 fail-closed and `jose`; the service uses `jsonwebtoken`. An env-driven CORS allowlist (`AUTH_ALLOWED_ORIGINS`) is a direct-call fallback only.
- **Cron:** `worker.ts` `scheduled` handler calls `/api/cron/process-deletions` with `CRON_SECRET`; `wrangler.jsonc` has `triggers.crons: ["0 2 * * *"]`. Root `vercel.json` cron stays until cutover.
- **Blog:** request-time `node:fs` removed; public posts merge stored SiteConfig rows over `DEFAULT_BLOG_POSTS`. ISR `revalidate = 300` on `/` and `/blog/[slug]`; `/blog` stays SSR for searchParams paging.
- **PWA:** cache v8; four endpoints added to both allowlists; `CLEAR_API_CACHE` purges on logout and identity change.
- **Security:** `.gitleaks.toml` current-tree config added; CI job documented only (workflow permission). `.env.example` redacted; `AUTH_SERVICE_URL`, `INTERNAL_API_SECRET`, and `CRON_SECRET` are server-only.
- **Em dashes:** removed from tracked text and code except `.github/workflows/opencode.yml` (workflow permission).
- **Last green QA (2026-12-15):** tsc 0; lint exit 0 (warnings only); jest 126/126 suites 1339/1339; `npm run build` exit 0 with Turbopack and `.open-next/worker.js`; `wrangler deploy --dry-run` exit 0 (26.7 MiB).
- **Open follow-ups:** production deploy after merge to `main` then a live smoke test of `/api/posts/feed`; Vercel project settings, auth CI, Worker CPU measurement, preview URL protection, deploy workflows, Node swap implementations, cutover, CI secret-scan job.
- **Next action:** merge to `main`, deploy the Worker, and confirm `GET https://alongng.com/api/posts/feed` returns 200 (with auth for suggestions); then configure the Vercel auth project and auth CI.
