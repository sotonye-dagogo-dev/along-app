# State

> **Metadata**
> - last-updated-by: resume-session 2026-12-14 (resumed interrupted WIP PR #269; build fix and auth CORS verified)
> - last-verified-against-code: 2026-12-14 (fresh root tsc 0, lint 0, jest 126/1332, production-install cf:build 0)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 96, Cloudflare migration. The auth extraction, proxy, cron, build-fix, and auth-CORS slices are done.
- **Checkpoint:** `checkpoints/in-progress.md` reset to idle. `resume-session` verified the interrupted WIP PR #269.
- **App version:** `package.json`, both lockfiles, README, and CHANGELOG at `1.0.1`.
- **Deployment target:** Cloudflare Workers via `@opennextjs/cloudflare` (main app) plus Vercel (`services/auth`). Local build is 27.9 MiB uncompressed under the 64 MiB limit.
- **Build fix:** build-time packages (Tailwind/PostCSS, TypeScript, Prisma, Wrangler, needed `@types`) are in `dependencies` for root and `services/auth`. `npm ci --omit=dev` then `cf:build` passes.
- **Auth:** 10 bcrypt/OTP route groups live in `services/auth`. Root keeps `google`, `link/status`, `logout`, `me`, `refresh`. `/api/auth/[...path]` proxies same-origin with 503 fail-closed and `jose`; the service uses `jsonwebtoken`. An env-driven CORS allowlist (`AUTH_ALLOWED_ORIGINS`) is a direct-call fallback only.
- **Cron:** `worker.ts` `scheduled` handler calls `/api/cron/process-deletions` with `CRON_SECRET`; `wrangler.jsonc` has `triggers.crons: ["0 2 * * *"]`. Root `vercel.json` cron stays until cutover.
- **Blog:** request-time `node:fs` removed; public posts merge stored SiteConfig rows over `DEFAULT_BLOG_POSTS`. ISR `revalidate = 300` on `/` and `/blog/[slug]`; `/blog` stays SSR for searchParams paging.
- **PWA:** cache v8; four endpoints added to both allowlists; `CLEAR_API_CACHE` purges on logout and identity change.
- **Security:** `.gitleaks.toml` current-tree config added; CI job documented only (workflow permission). `.env.example` redacted; `AUTH_SERVICE_URL`, `INTERNAL_API_SECRET`, and `CRON_SECRET` are server-only.
- **Em dashes:** removed from tracked text and code except `.github/workflows/opencode.yml` (workflow permission).
- **Last green QA (2026-12-14):** fresh root tsc 0; lint exit 0 (warnings only); jest 126/126 suites 1332/1332; production-install `cf:build` 0; auth service production-install typecheck 0.
- **Open follow-ups:** Cloudflare Workers Builds log for `622e9ac` is still red; Vercel project settings, auth CI, Worker CPU measurement, preview URL protection, deploy workflows, cutover, CI secret-scan job.
- **Next action:** read the Cloudflare build log, then configure the Vercel auth project and auth CI.
