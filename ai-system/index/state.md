# State

> **Metadata**
> - last-updated-by: resume-session 2026-12-05 (Sprint 93: GA4 via @next/third-parties — closed)
> - last-verified-against-code: 2026-12-05 (Sprint 93 QA green: tsc 0, jest 122/122 suites 1301/1301, build clean)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 93 — GA4 via `@next/third-parties` — **complete, QA green, checkpoint closed** (2026-12-05).
- **Checkpoint:** `checkpoints/in-progress.md` empty (no active work); next directive comes from `planning/task-queue.md`.
- **Drift check (2026-12-05):** minor — reconciled (duplicate `.env.example` GA placeholder; created v4 `index/state.md` + `index/file-summaries.md`).
- **Environment notes:** interrupted install corrupted `node_modules` → repaired with `npm ci`; root jest now excludes standalone ESM `mcp-server/`.
- **Router:** App Router only (`app/layout.tsx`; no `pages/`). **Package manager:** npm.
- **GA4 contract:** no `NEXT_PUBLIC_GA_ID` → no analytics component; package owns route page views (no second listener); custom events only via `trackAnalyticsEvent` (no raw search text / user identifiers). **Open follow-up:** wire event triggers at call sites (share/search/install/signup).
- **Last green QA (2026-12-05):** tsc 0, jest 122/122 suites 1301/1301 tests, lint clean on touched files, `npm run build` clean (107 static pages).
- **Next action:** pick the next directive from `planning/task-queue.md`.
