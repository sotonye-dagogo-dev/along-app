# File Summaries

> **Metadata**
> - last-updated-by: sync-context 2026-12-05 (Sprint 93: GA4 via @next/third-parties — QA green, closed)
> - last-verified-against-code: 2026-12-05 (Sprint 93 QA green)
> - staleness-policy: refresh 1–3 lines per changed file on every sync; flag entries older than the file's last git commit

> **Overview:** Compact per-file summaries for recently changed files (v4 index). Auto-derivable from git — prefer `git log -1 --format=%ad -- <file>` for ground truth.

---

## Sprint 93 — GA4 (2026-12-05, QA green, uncommitted)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `package.json` / `package-lock.json` | Add `@next/third-parties@^16.5.0` (official Next.js GA4 integration). | 2026-12-05 |
| `app/layout.tsx` | Root layout conditionally renders `<GoogleAnalytics gaId={NEXT_PUBLIC_GA_ID} />` after the provider tree; no-op when the env var is unset. Package tracks App Router route changes (no duplicate page_view listener). | 2026-12-05 |
| `app/lib/analytics.ts` | NEW, `"use client"` — `trackAnalyticsEvent(name, params)` wraps `sendGAEvent`; typed event map (`route_shared`, `route_searched`, `pwa_install`, `sign_up`); returns early without `NEXT_PUBLIC_GA_ID`; params exclude raw search text and user identifiers. | 2026-12-05 |
| `app/__tests__/analytics.test.ts` | NEW — sends typed event with/without params; no send when `NEXT_PUBLIC_GA_ID` empty (mocked `sendGAEvent`; manual `process.env` save/restore — repo convention, since this Jest setup lacks `jest.stubEnv`). | 2026-12-05 |
| `jest.config.js` | Exclude standalone ESM `mcp-server/` from the root test sweep (it has its own `node --test` runner); scoped eslint-disable for the required CommonJS `require("next/jest")`. | 2026-12-05 |
| `.env.example` | Single documented `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX` placeholder (deduplicated this session; `.env` untouched). | 2026-12-05 |
| `ai-system/system-architecture.md` | New "Google Analytics 4" section: conditional mount, package-owned route views, typed-helper payload limits. | 2026-12-05 |
| `ai-system/memory/project-decisions.md` | Decision: GA4 via official Next.js integration only when env-configured; typed helper for all custom events. | 2026-12-05 |
| `ai-system/index/repo-map.md` | layout.tsx / `app/lib/analytics.ts` / `app/` entries updated for Sprint 93. | 2026-12-05 |
| `ai-system/index/dependency-graph.md` | `@next/third-parties` added to External Dependencies (used by root layout + analytics helper). | 2026-12-05 |
| `ai-system/index/state.md` | NEW (v4 file) — sprint closed, drift reconciled, QA numbers, GA4 contract + open follow-up. | 2026-12-05 |
| `ai-system/testing/test-results.md` | Sprint 93 run: tsc 0, jest 122/122 suites 1301/1301, lint clean, build clean. | 2026-12-05 |
