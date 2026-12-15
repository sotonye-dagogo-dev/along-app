# Test Results

> **Metadata**
> - last-updated-by: execute-feature 2026-12-15 (1.0.5 deploy/Preview fix QA)
> - last-verified-against-code: 2026-12-15 (tsc 0, lint 0 warnings-only, jest 128/128 suites 1359/1359, build 0, wrangler dry-run 0)
> - staleness-policy: overwritten on every test run - always current

> **Overview:** Latest test run results for Along. Updated by agents after running the test suite. Gives a quick snapshot of current project health. 1359 tests currently exist across 128 suites (verified by a real `npx jest --ci --runInBand` run on 2026-12-15).

---

## 1.0.5 follow-up QA (Cloudflare CI deploy + Preview URLs)

**Date:** 2026-12-15
**Run by:** AI agent (opencode - deploy fix)

- `npx tsc --noEmit --incremental` (6 GB heap) - PASS, exit 0.
- `npm run lint` - exit 0 (pre-existing warnings only).
- `npx jest --ci --runInBand` - 1359/1359 passing, 128/128 suites (553s). New coverage: cookie-domain `host-only` sentinel, `preview_urls` + preview vars/Hyperdrive, and the local placeholder guard.
- `npm run build` (OpenNext) - PASS, `.open-next/worker.js` emitted. Turbopack reported the known Windows `EINVAL` traced-copy warnings for `node:`-named chunks; the bundle and dry-run still completed.
- `npx wrangler deploy --dry-run` - PASS, 26,695.92 KiB / 5,913.05 KiB gzip; `HYPERDRIVE` bound by id `c978ed...`, production `AUTH_COOKIE_DOMAIN` still `.alongng.com`.
- `getPlatformProxy({ configPath: "wrangler.jsonc" })` - PASS, resolves `HYPERDRIVE` with the loopback placeholder (the exact call that failed in CI).
- `unstable_readConfig` - `preview_urls: true`; 13 preview vars; `AUTH_COOKIE_DOMAIN: "host-only"`; preview Hyperdrive binds the production id with a local placeholder.
- Redis `siteConfig:blogPosts` `1200ms` timeouts during prerender are non-fatal (cache fallback); the build completed.

---

## Sprint 96 auth extraction QA (auth service, proxy, cron, jose)

**Date:** 2026-12-13
**Run by:** AI agent (opencode - execute-feature)

- `npx tsc --noEmit` (root) - PASS, zero errors.
- `npm run lint` (root) - exit 0. Two pre-existing repo-wide findings were fixed (require imports in `metadata.test.ts`, explicit `any` in `suggestions`). Remaining output is warnings only.
- `npx jest --ci --runInBand` - 1326/1326 passing, 125/125 suites. New `authCrossIssuer` and `authProxy` suites pass; the five moved-route source tests now read the service paths.
- `DATABASE_URL=... DIRECT_URL=... npm run build` (root) - PASS, including `/api/auth/[...path]`, the static auth routes, and middleware.
- `npm run cf:build` - PASS. OpenNext bundled the middleware, assets, cache, and server function.
- `npx wrangler deploy --dry-run --outdir /tmp/along-worker-dry` - PASS. Worker bundle is 27.9 MiB uncompressed, under the current 64 MiB limit. `ASSETS` binding detected.
- `npm install` then `prisma generate` in `services/auth` - PASS. Generated `app/generated/prisma` and `package-lock.json`.
- `npx tsc --noEmit` in `services/auth` - PASS, zero errors.
- `npm run build` in `services/auth` - PASS. All 10 auth routes plus `/api/internal/resend-verification` build as dynamic; `/` is static.
- Zero application test failures introduced.

---

## Sprint 96 implementation QA (Cloudflare adapter, blog source, PWA purge, auth scaffold)

**Date:** 2026-12-13
**Run by:** AI agent (opencode - execute-feature)

- `npx tsc --noEmit` - PASS, zero errors.
- `npx next lint --file ...` on 6 touched source/test files - PASS, zero warnings or errors.
- `npx jest --ci --maxWorkers=2 --silent` - 1310/1310 passing, 123/123 suites. Includes the new `cloudflareMigration` guard suite and the extended PWA config suite.
- `DATABASE_URL=... DIRECT_URL=... SKIP_ENV_VALIDATION=1 npm run build` - PASS (prisma generate plus next build). `/blog/[slug]` prerenders the 6 default posts.
- `npm run cf:build` - PASS. OpenNext generated `.open-next/worker.js` after bundling the middleware, static assets, cache assets, and server function.
- Zero application test failures introduced.

---

## Sprint 95 QA (Session integrity, prompt persistence, navigation speed, GA4 call sites)

**Date:** 2026-12-10
**Run by:** AI agent (opencode - cloud-session)

- `npx tsc --noEmit` - PASS, zero errors.
- `npx jest --runInBand` - 1303/1303 passing, 122/122 suites. Two focused regression assertions were added (30-day snapshot TTL; prompt keys preserved by safe refresh).
- `npm run lint` - exit 1 from repo-wide pre-existing findings only (`app/__tests__/utils/metadata.test.ts` require imports, `app/api/suggestions/route.ts` explicit `any`). Every touched file is clean; the QA profile keeps repo-wide findings out of scope and CI lint non-blocking.
- `DATABASE_URL=... DIRECT_URL=... npm run build` - PASS, `prisma generate` plus `next build` completed. Fake CI URLs were required because the headless runner has no database URL configured.
- `node --check public/sw.js` - PASS.
- Zero application test failures introduced.

---

## Last Run (Build)

**Date:** 2026-12-10
**Run by:** AI agent (opencode - execute-feature Sprint 94, kit 4.0.0 -> 4.2.0 + MCP 4.2.0, resumed once via resume-session)

**Build Result:**
- `node node_modules/typescript/bin/tsc --noEmit` - PASS, zero errors (exit 0; re-run without concurrent jest load after the first attempt hit the 600s tool timeout)
- `npx jest --ci --maxWorkers=2 --silent` - 1301/1301 passing, 122/122 suites (556s). No test file changed this sprint, so this is a regression check on the unchanged app.
- `cd mcp-server && npm test` - 16/18 passing in this project. Both failures are the release's template-repo self-checks: `resolveKitPaths` must report `mode: template` (a bootstrapped project reports `project`), and the template docs must hold zero em dashes (project-owned docs hold 3005). The same suite is 18/18 in the upstream `ai-system-template` clone, verified this session.
- MCP stdio smoke against this repo root - 15 tools advertised; `check_system_health` `ok: true`, 0 errors, 1 warn (project-doc em dashes); `detect_environment` reports `ui: true` for `app/globals.css`; `get_design_guidance` reports `available: true`.
- `npx next lint` - not run: no application file changed this sprint (kit docs, workflows, and the standalone `mcp-server` package only).
- `npm run build` - not run: no application code, dependency, schema, or build-config change; `package.json` and `package-lock.json` are untouched by this sprint.
- Zero application test failures.