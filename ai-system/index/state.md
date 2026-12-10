# State

> **Metadata**
> - last-updated-by: update-ai-system 2026-12-10 (Sprint 95: session integrity, prompt persistence, navigation speed, GA4 wiring)
> - last-verified-against-code: 2026-12-10 (tsc 0, jest 122/122 suites 1303/1303, build clean with CI fake DB URLs)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 95, session integrity, prompt persistence, navigation speed, GA4 call sites. **Complete and QA green** (2026-12-10).
- **Checkpoint:** `checkpoints/in-progress.md` reset to idle; next directive comes from `planning/task-queue.md`.
- **Drift check (2026-12-10):** docs reconciled against the 14 changed source files. No schema, dependency, or API-shape drift.
- **Kit version:** `ai-context.md` records `installed-ai-system-version: 4.2.0`; `VERSION` is `4.2.0`.
- **Session contract (Sprint 95):** `sessionResolved` in AuthProvider gates `isGuest`; refresh grace covers `/api/auth/me`; snapshot TTL is 30 days. Transient 429/5xx/network never fabricates a guest.
- **Prompt contract:** PlatformTour resume dismissal is terminal (`dismissedAt`); safe refresh preserves tour, guest-tour, announcement, review, offline-queue, and reload-guard keys.
- **Navigation:** service worker (v7) does not intercept `/_next/` or RSC/prefetch, and bounds navigations with a 4.5s network timeout plus cache fallback.
- **Analytics:** `route_shared`, `route_searched`, `pwa_install`, and `sign_up` are now emitted at their call sites, no raw query or user identifiers.
- **Last green QA (2026-12-10):** tsc 0; jest 122/122 suites 1303/1303; touched-file lint clean; `next build` clean with fake `DATABASE_URL`/`DIRECT_URL`.
- **Open follow-ups:** repo-wide pre-existing lint errors remain in `app/__tests__/utils/metadata.test.ts` and `app/api/suggestions/route.ts` (out of scope per QA profile); lint stays non-blocking in CI.
- **Next action:** pick the next directive from `planning/task-queue.md`.
