# State

> **Metadata**
> - last-updated-by: execute-feature 2026-12-13 (Sprint 96 auth extraction, proxy, cron, cross-issuer tests)
> - last-verified-against-code: 2026-12-13 (root tsc 0, lint 0, build 0, cf:build 0, wrangler dry-run 0, jest 125/1326; service tsc 0, build 0)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 96, Cloudflare migration. **Second implementation slice complete** (2026-12-13); auth extraction, proxy, and cron are done.
- **Checkpoint:** `checkpoints/in-progress.md` reset to idle. Next work is Vercel project setup and auth CI.
- **App version:** `package.json` and lockfile at `1.0.0`; `CHANGELOG.md` 1.0.0 entry added.
- **Deployment target:** Cloudflare Workers via `@opennextjs/cloudflare` (main app) plus Vercel (`services/auth`). `cf:build` and `wrangler deploy --dry-run` verified locally; bundle is 27.9 MiB uncompressed under the 64 MiB limit.
- **Auth:** 10 bcrypt/OTP route groups live in `services/auth` and build there. Root keeps `google`, `link/status`, `logout`, `me`, `refresh`. `/api/auth/[...path]` proxies same-origin with 503 fail-closed. Main app uses `jose`; service uses `jsonwebtoken`; cross-issuer tests pass.
- **Cron:** `worker.ts` `scheduled` handler calls `/api/cron/process-deletions` with `CRON_SECRET`; `wrangler.jsonc` has `triggers.crons: ["0 2 * * *"]`. Root `vercel.json` cron stays until cutover.
- **Blog:** request-time `node:fs` removed; public posts merge stored SiteConfig rows over `DEFAULT_BLOG_POSTS`. ISR `revalidate = 300` on `/` and `/blog/[slug]`; `/blog` stays SSR for searchParams paging.
- **PWA:** cache v8; four endpoints added to both allowlists; `CLEAR_API_CACHE` purges on logout and identity change.
- **Security:** `.gitleaks.toml` current-tree config added; CI job documented only (workflow permission). `.env.example` redacted; `AUTH_SERVICE_URL`, `INTERNAL_API_SECRET`, and `CRON_SECRET` are server-only.
- **Em dashes:** removed from tracked text and code except `.github/workflows/opencode.yml` (workflow permission).
- **Last green QA (2026-12-13):** root tsc 0; lint exit 0; `npm run build` 0; `npm run cf:build` 0; wrangler dry-run 0; jest 125/125 suites 1326/1326. Auth service tsc 0 and build 0.
- **Open follow-ups:** Vercel project settings, auth CI, Worker CPU measurement, preview URL protection, deploy workflows, cutover, CI secret-scan job.
- **Next action:** configure the Vercel auth project and auth CI, or continue with the pending Phase 1 items in `planning/cloudflare-migration.md` section 10.
