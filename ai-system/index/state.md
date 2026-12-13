# State

> **Metadata**
> - last-updated-by: execute-feature 2026-12-13 (Sprint 96 implementation: adapter, blog, PWA, auth scaffold, docs)
> - last-verified-against-code: 2026-12-13 (tsc 0, lint 0 on touched files, build 0, cf:build 0, jest 123/1310)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 96, Cloudflare migration. **First implementation slice complete** (2026-12-13); planning locked the same day.
- **Checkpoint:** `checkpoints/in-progress.md` reset to idle; next work is auth route extraction and proxy.
- **App version:** `package.json` and lockfile at `1.0.0`; `CHANGELOG.md` 1.0.0 entry added.
- **Deployment target:** Cloudflare Workers via `@opennextjs/cloudflare` (main app) plus Vercel (`services/auth`). Adapter scaffold present; `npm run cf:build` verified locally.
- **Blog:** request-time `node:fs` removed; public posts merge stored SiteConfig rows over `DEFAULT_BLOG_POSTS`. ISR `revalidate = 300` on `/` and `/blog/[slug]`; `/blog` stays SSR for searchParams paging.
- **PWA:** cache v8; four endpoints added to both allowlists; `CLEAR_API_CACHE` purges on logout and identity change.
- **Security:** `.gitleaks.toml` current-tree config added; CI job documented only (workflow permission). `.env.example` redacted; `AUTH_SERVICE_URL` is server-only.
- **Em dashes:** removed from tracked text and code except `.github/workflows/opencode.yml` (workflow permission).
- **Last green QA (2026-12-13):** tsc 0; next lint 0 on touched files; `npm run build` 0; `npm run cf:build` 0; jest 123/123 suites 1310/1310.
- **Open follow-ups:** auth extraction and proxy, auth contract/cross-issuer tests, Vercel project and auth CI, Worker CPU measurement, cron, preview protection, deploy workflows, cutover, CI secret-scan job.
- **Next action:** start the auth extraction session, or continue with the pending Phase 1 items in `planning/cloudflare-migration.md` section 10.
