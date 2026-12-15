# File Summaries

> **Metadata**
> - last-updated-by: execute-feature 2026-12-15 (production DB hotfix + CI deploy/Preview fix; 1.0.5)
> - last-verified-against-code: 2026-12-15 (1.0.5 QA gate re-run in progress; prior gate live-verified on Worker `4b697242`)
> - staleness-policy: refresh 1–3 lines per changed file on every sync; flag entries older than the file's last git commit

> **Overview:** Compact per-file summaries for recently changed files (v4 index). Auto-derivable from git - prefer `git log -1 --format=%ad -- <file>` for ground truth.

---

## Sprint 96 - Production DB hotfix + CI deploy/Preview fix (2026-12-15, execute-feature, 1.0.5)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `wrangler.jsonc` | Production `HYPERDRIVE` binding plus a loopback `localConnectionString` placeholder so OpenNext's CI `getPlatformProxy` succeeds without changing the remote binding; `preview_urls: true`; `previews.vars` (all non-secret vars, `AUTH_COOKIE_DOMAIN: "host-only"`) and `previews.hyperdrive` (production config, no write isolation); `alongng.com` custom domain and daily cron unchanged. | 2026-12-15 |
| `worker.ts`, `app/lib/db/requestContext.ts`, `app/lib/db/prisma.ts` | Per-request Prisma client from the `HYPERDRIVE` connection string via a `globalThis`-shared `AsyncLocalStorage`; streaming responses close the client on end/error/cancel; singleton fallback outside Workers. | 2026-12-15 |
| `app/api/site-config/route.ts`, `app/lib/utils/siteConfig.ts`, `app/lib/config/siteNotice.ts`, `app/lib/config/admin.ts` | Strict site-config read; `503 no-store` when cache + DB fail; maintenance default `true` (including restore-to-default). | 2026-12-15 |
| `app/lib/config/authSession.ts`, `services/auth/lib/config/authSession.ts` | `.alongng.com` cookie domain in production plus the `host-only` sentinel for workers.dev Previews; copies stay byte-identical. | 2026-12-15 |
| `app/__tests__/config/{authSession,cloudflareMigration,siteConfig,requestContext}.test.ts` | Guards for the cookie-domain sentinel, `preview_urls`/`previews` vars + Hyperdrive, the local placeholder, strict site-config, maintenance defaults, and request-store isolation. | 2026-12-15 |
| `CHANGELOG.md` | `1.0.5` release notes including the CI deploy/Preview fix. | 2026-12-15 |

---

## Sprint 96 - Prisma Workers runtime + custom domain (2026-12-15, execute-feature, 1.0.4)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `prisma/schema.prisma` | Generator gains `runtime = "cloudflare"`; the query compiler is emitted as a static `.wasm` module instead of base64 + runtime `WebAssembly.Module()`, fixing the Workers feed 500. | 2026-12-15 |
| `app/generated/prisma/*` | Regenerated for the Cloudflare runtime: imports `@prisma/client/runtime/wasm-compiler-edge`, ships `internal/query_compiler_bg.wasm` and `query_compiler_bg.js`, drops the base64 decoder. | 2026-12-15 |
| `package.json` | `dev`, `next:build`, and `vercel-build` add `--turbopack` so OpenNext patches Prisma's WASM chunk loading. Version `1.0.4`. | 2026-12-15 |
| `wrangler.jsonc` | New `routes` block binds `alongng.com` with `custom_domain: true`, replacing the manual dashboard binding. | 2026-12-15 |
| `app/__tests__/config/authCrossIssuer.test.ts` | Schema-copy guard now compares the datasource and models only; root must use the cloudflare runtime and the auth copy must not. | 2026-12-15 |
| `app/__tests__/config/cloudflareMigration.test.ts` | New guards for the Prisma cloudflare runtime, the Turbopack build, and the custom-domain route. | 2026-12-15 |
| `package-lock.json`, `services/auth/package.json`, `services/auth/package-lock.json` | Version `1.0.4`. | 2026-12-15 |
| `README.md`, `CHANGELOG.md` | `1.0.4` baseline and release notes. | 2026-12-15 |

---

## Sprint 96 - OpenNext build-step fix (2026-12-14, execute-feature, 1.0.3)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `package.json` | `build` now runs `opennextjs-cloudflare build`; the Next.js build moved to `next:build` (`prisma generate && next build`). `cf:preview`/`cf:deploy` build first. `vercel-build` unchanged. Version `1.0.3`. | 2026-12-14 |
| `open-next.config.ts` | Sets `buildCommand: "npm run next:build"` so OpenNext drives the Next build (setting standalone mode) and `npm run build` does not recurse. | 2026-12-14 |
| `app/__tests__/config/cloudflareMigration.test.ts` | New guard: `build` invokes OpenNext, `next:build` runs Next, and the config points at `next:build`. | 2026-12-14 |
| `package-lock.json`, `services/auth/package.json`, `services/auth/package-lock.json` | Version `1.0.3`. | 2026-12-14 |
| `README.md`, `CHANGELOG.md` | Build pipeline note and `1.0.3` release notes. | 2026-12-14 |

---

## Sprint 96 - Worker Previews config and Edge-safe imports (2026-12-14, execute-feature)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `wrangler.jsonc` | Adds the required `previews: {}` block for `wrangler preview` / Workers Builds previews; production `triggers.crons` stays top level. Comments note Previews do not support crons or inherit production secrets. | 2026-12-14 |
| `middleware.ts`, `app/lib/utils/auth.ts` | Import `jose/jwt/sign` and `jose/jwt/verify` subpaths instead of the barrel, dropping the unused JWE decompression path from the Edge bundle. | 2026-12-14 |
| `app/lib/db/redis.ts` | Imports `Redis` from `@upstash/redis/cloudflare`, the Workers build that does not read `process.version`. | 2026-12-14 |
| `app/lib/db/requestContext.ts` | `AsyncLocalStorage` request store (storage on `globalThis` so separately bundled Worker and server share it) carrying the `HYPERDRIVE` connection string so `worker.ts` and `prisma.ts` build one Prisma client per Workers request. | 2026-12-15 |
| `package.json`, `package-lock.json` | Version `1.0.2`. | 2026-12-14 |
| `services/auth/package.json`, `services/auth/package-lock.json` | Version `1.0.2`; lockfile matches. | 2026-12-14 |
| `app/__tests__/config/cloudflareMigration.test.ts` | New guards for the `previews` block plus production cron, the `jose` subpaths, and the `@upstash/redis/cloudflare` export. | 2026-12-14 |
| `app/__tests__/config/authCrossIssuer.test.ts` | Accepts `jose` subpath imports while still rejecting `jsonwebtoken` in the main app. | 2026-12-14 |

---

## Sprint 96 - Cloudflare build fix and auth CORS fallback (2026-12-14, resume-session)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `package.json`, `package-lock.json` | Build-time packages move to `dependencies` so a production-only install can build. Version `1.0.1`. | 2026-12-14 |
| `services/auth/package.json`, `services/auth/package-lock.json` | Same dependency reclassification for the auth service; version `1.0.1`. | 2026-12-14 |
| `services/auth/lib/cors.ts` | Env-driven origin allowlist (`AUTH_ALLOWED_ORIGINS` plus the `NEXT_PUBLIC_APP_URL` origin, localhost defaults). No production host is hardcoded. | 2026-12-14 |
| `services/auth/middleware.ts` | Applies the allowlist to `/api/auth/:path*`: 204 preflight, echoed allowlisted origin, credentials, `Vary: Origin`. | 2026-12-14 |
| `app/__tests__/config/authCors.test.ts` | CORS contract test; strips comments before the hardcoded-domain guard so doc copy cannot trip it. | 2026-12-14 |
| `app/__tests__/config/cloudflareMigration.test.ts` | Adds the production-dependency guard and expects `wrangler` under `dependencies`. | 2026-12-14 |
| `scripts/lib/dbTransfer/codec.ts` | Type-only `Buffer` cast so a fresh `tsc` passes under `@types/node` 24 with TypeScript 5.6. No runtime change. | 2026-12-14 |

---

## Sprint 95 - Session integrity, prompt persistence, navigation speed, GA4 call sites (2026-12-10, cloud-session)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `middleware.ts` | Refresh grace now also covers the read-only `/api/auth/me` probe via `isAuthRepairEndpoint`; login/refresh/logout/register/OTP/Google keep the raw cookie state. Stops an expired access token from pushing a valid session into a rate-limited refresh. | 2026-12-10 |
| `app/providers/AuthProvider.tsx` | Adds `sessionResolved`; only a 200, a guest 200, a refresh 401, or a terminal 4xx resolves it. `isGuest` requires it, so 429/5xx/network blips keep the last-known session instead of showing the guest banner. | 2026-12-10 |
| `app/hooks/useRequireAuth.ts` | Returns the context `isGuest` and redirects only after `sessionResolved`, so a transient failure cannot bounce a signed-in user to `/login`. | 2026-12-10 |
| `app/lib/config/authOffline.ts` | Snapshot TTL raised from 7 to 30 days to match the remembered-session refresh window. | 2026-12-10 |
| `app/lib/config/safeRefresh.ts` | Preserves tour state, guest-tour/announcement/review dismissals, the offline queue, the chunk reload guard, and geo bias through a safe refresh. | 2026-12-10 |
| `app/components/features/tour/PlatformTour.tsx` | The resume prompt's dismiss button now writes a terminal `dismissedAt` so it does not reappear on every reload; replay stays available. | 2026-12-10 |
| `public/sw.js` | Cache version v7. Bypasses `/_next/` and RSC/prefetch requests; navigations race the network against a 4.5s timeout with the cached shell as fallback. Removes the per-tap service-worker stall. | 2026-12-10 |
| `app/lib/config/pwa.ts` | `PWA_CACHE_VERSION` v6 -> v7 in sync with the service worker. | 2026-12-10 |
| `app/hooks/usePostShare.ts` | Emits `route_shared` with `native_share`, `clipboard`, or `link` after a successful share. | 2026-12-10 |
| `app/(dashboard)/search/SearchPage.tsx` | Emits `route_searched` with `result_count` and `search_type`, deduped per query/tab and skipped for aborted requests. | 2026-12-10 |
| `app/components/pwa/InstallPrompt.tsx` | Emits `pwa_install` with a detected `platform` once per session, deduping the accepted prompt and `appinstalled`. | 2026-12-10 |
| `app/(auth)/register/page.tsx` | Emits `sign_up` with `method: "email"` after a successful registration. | 2026-12-10 |
| `app/__tests__/config/authOffline.test.ts` | Locks the 30-day snapshot TTL. | 2026-12-10 |
| `app/__tests__/config/siteNotice.test.ts` | Safe-refresh contract now asserts the tour state and guest-tour dismissal keys survive. | 2026-12-10 |

---

## Sprint 94 - ai-system kit 4.0.0 → 4.2.0 + MCP server 4.2.0 (2026-12-10, execute-feature)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `ai-system/protocols/{environment-readiness,small-model-profile,ui-quality-gate}.md` | NEW from 4.1.0/4.2.0 - change tiers and gate order, compact model profile, always-present UI quality gate (two modes, four status words, five static check areas). | 2026-12-10 |
| `ai-system/standards/writing-standard.md` | NEW (4.1.0) - ASD-STE100 style rules and the em-dash ban for framework docs and generated text. | 2026-12-10 |
| `ai-system/testing/qa-profile.md` | NEW (4.1.0) - project QA facts (restore command, gate commands, required secrets); fill on first use. | 2026-12-10 |
| `ai-system/tools/integrations/design-sources.{md,json}` | NEW (4.2.0) - ten pinned design sources with commit SHA, license, and the provenance map the MCP search resolves against. | 2026-12-10 |
| `ai-system/skills/packs/design/**` | NEW (4.2.0, pack 12) - `ui-quality-gates`, `interface-review`, `design-md-synthesis`, `diagram-authoring`, `landing-and-slides`, six data JSON files plus `ATTRIBUTION.md`. | 2026-12-10 |
| `ai-system/commands/*`, `agents/*`, `protocols/*`, `evals/*`, `repair-seeds/*`, `skills/*`, `tools/registry.md`, `standards/engineering-principles.md` | Merged from upstream 4.2.0 (merge-clean: local bytes matched an upstream ancestor commit). Adds the 4.1.0 environment-readiness/writing-standard wiring and the 4.2.0 UI gate links. | 2026-12-10 |
| `ai-system/design-system.md` | PRESERVED LOCAL - project-filled token and component tables; the upstream copy is the blank `[#hex]` scaffold, so it was classified divergent and not merged. | 2026-12-10 |
| `VERSION`, `CHANGELOG.md`, `MIGRATION.md`, `V2_TO_V3_MIGRATION.md`, `V3_TO_V4_MIGRATION.md`, `LICENSE` | Root template files advanced to 4.2.0 (`V3_TO_V4_MIGRATION.md` and `LICENSE` are new). | 2026-12-10 |
| `.github/workflows/opencode.yml` | Adds the OWNER/MEMBER/COLLABORATOR guard on both trigger jobs. | 2026-12-10 |
| `.github/workflows/{antigravity,cline,kilo}.yml` | NEW - comment-trigger runners (`/agy`, `/cline`, `/kilo`) calling the central reusable workflows; inert unless commented. Project `ci.yml` untouched. | 2026-12-10 |
| `ai-context.md` | `installed-ai-system-version: 4.0.0` → `4.2.0`. | 2026-12-10 |
| `mcp-server/{index.js,lib/*.js,test/mcp-server.test.js,package.json,package-lock.json,README.md}` | Upgraded 4.0.0 → 4.2.0 from `Sotonye0808/ai-system-template` (the release that ships `mcp-server/`; `default-template` has none). Adds `get_design_guidance`, `search_design_data`, `detect_environment.ui`, `check_writing_standard`. | 2026-12-10 |

---

## Sprint 93 - GA4 (2026-12-05, QA green, uncommitted)

| File | Summary | last-changed |
| ---- | ------- | ------------ |
| `package.json` / `package-lock.json` | Add `@next/third-parties@^16.5.0` (official Next.js GA4 integration). | 2026-12-05 |
| `app/layout.tsx` | Root layout conditionally renders `<GoogleAnalytics gaId={NEXT_PUBLIC_GA_ID} />` after the provider tree; no-op when the env var is unset. Package tracks App Router route changes (no duplicate page_view listener). | 2026-12-05 |
| `app/lib/analytics.ts` | NEW, `"use client"` - `trackAnalyticsEvent(name, params)` wraps `sendGAEvent`; typed event map (`route_shared`, `route_searched`, `pwa_install`, `sign_up`); returns early without `NEXT_PUBLIC_GA_ID`; params exclude raw search text and user identifiers. | 2026-12-05 |
| `app/__tests__/analytics.test.ts` | NEW - sends typed event with/without params; no send when `NEXT_PUBLIC_GA_ID` empty (mocked `sendGAEvent`; manual `process.env` save/restore - repo convention, since this Jest setup lacks `jest.stubEnv`). | 2026-12-05 |
| `jest.config.js` | Exclude standalone ESM `mcp-server/` from the root test sweep (it has its own `node --test` runner); scoped eslint-disable for the required CommonJS `require("next/jest")`. | 2026-12-05 |
| `.env.example` | Single documented `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX` placeholder (deduplicated this session; `.env` untouched). | 2026-12-05 |
| `ai-system/system-architecture.md` | New "Google Analytics 4" section: conditional mount, package-owned route views, typed-helper payload limits. | 2026-12-05 |
| `ai-system/memory/project-decisions.md` | Decision: GA4 via official Next.js integration only when env-configured; typed helper for all custom events. | 2026-12-05 |
| `ai-system/index/repo-map.md` | layout.tsx / `app/lib/analytics.ts` / `app/` entries updated for Sprint 93. | 2026-12-05 |
| `ai-system/index/dependency-graph.md` | `@next/third-parties` added to External Dependencies (used by root layout + analytics helper). | 2026-12-05 |
| `ai-system/index/state.md` | NEW (v4 file) - sprint closed, drift reconciled, QA numbers, GA4 contract + open follow-up. | 2026-12-05 |
| `ai-system/testing/test-results.md` | Sprint 93 run: tsc 0, jest 122/122 suites 1301/1301, lint clean, build clean. | 2026-12-05 |
