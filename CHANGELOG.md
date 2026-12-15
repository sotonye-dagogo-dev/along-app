# Changelog

Semantic versioning. Each release lists changes for projects bootstrapped from an earlier template version.

> This file tracks the ai-system framework kit releases. Along application
> releases are recorded first, under "Along Application Releases".

## Along Application Releases

### [1.0.5] - 2026-12-15 - Hyperdrive DB transport, strict site-config reads, shared auth cookies

- Fix the intermittent production 500s (`/api/posts/feed`, `/api/site-config`,
  `/api/stats`). `wrangler tail` showed `Error: timeout exceeded when trying to
  connect` from `pg` after the 5s connect timeout: Workers opened a fresh raw
  TCP connection to Supabase per request/pool and connection setup timed out
  under load. Added a Cloudflare Hyperdrive binding (`HYPERDRIVE`) against the
  Supabase database and a per-request Prisma client passed through
  `AsyncLocalStorage` in `worker.ts` (`app/lib/db/requestContext.ts`), so
  Hyperdrive owns the warm connection pool and no request reuses another
  request's socket. Without a Hyperdrive binding (local/Vercel/build) Prisma
  keeps its module singleton.
- Stop `/api/site-config` from silently publishing defaults when both Redis and
  Postgres fail. Reads now go through `readSiteConfig` (strict) and the endpoint
  answers `503 { error: "site_config_unavailable" }` with `no-store` so the
  banner island keeps its last-known state and retries; a missing row still
  resolves to the shipped default.
- Maintenance mode now defaults to ON: `SITE_NOTICE_CONFIG.defaults.maintenance`
  and the admin `maintenanceMode` config default (including restore-to-default)
  are `true`; the middleware mutation gate stays Redis-only and fail-open.
- Fix cross-subdomain session loss (the intermittent `401 Not authenticated` on
  `/api/suggestions` for signed-in users). `authCookieDomain()` scopes auth
  cookies to `.alongng.com` in production (override with `AUTH_COOKIE_DOMAIN`,
  set in `wrangler.jsonc`), applied by the root and auth-service cookie
  writers, middleware refresh grace/stale cleanup, and the Google OAuth
  handshake cookie. Unauthenticated calls to `/api/suggestions` still return
  401 by design.
- Added tests for cookie domain resolution, strict/lenient site-config reads,
  maintenance defaults, and the Hyperdrive/cookie-domain worker config.
- Fix the Cloudflare Workers Builds deploy failure after the `main` merge.
  `wrangler deploy` delegates to `opennextjs-cloudflare deploy` in OpenNext
  projects, and OpenNext's deploy calls Wrangler `getPlatformProxy`, which
  requires a local Hyperdrive connection string even for a remote deploy.
  Added a non-secret `localConnectionString` placeholder (loopback Postgres)
  to the `HYPERDRIVE` binding so the CI deploy can enumerate bindings; the
  deployed Worker still receives only the Hyperdrive `id`. Local development
  overrides it with `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`.
- Enable Worker Preview URLs with `preview_urls: true`. A custom-domain route
  otherwise disables `workers.dev`, which is why a Preview deploy reported no
  active URL. The `previews` block now repeats every non-secret runtime var
  (Previews do not inherit production settings) and binds the approved
  production Hyperdrive config (no preview write isolation). Preview auth
  cookies use the new `AUTH_COOKIE_DOMAIN=host-only` sentinel because a
  workers.dev host cannot set a `.alongng.com` cookie.

### [1.0.4] - 2026-12-15 - Prisma Workers runtime and production custom domain

- Fix the production `/api/posts/feed` 500. Cloudflare's tail showed
  `CompileError: WebAssembly.Module(): Wasm code generation disallowed by
  embedder` from Prisma's query compiler: the generated client used the default
  Node runtime, which decodes a base64 WASM string and calls
  `new WebAssembly.Module()` at query time, and Workers forbids runtime WASM
  compilation.
- Set the Prisma generator `runtime = "cloudflare"` so the client imports the
  query-compiler WASM as a static module that Wrangler bundles at build time.
  The Vercel auth service keeps its own Node schema.
- Build Next with Turbopack (`next:build`/`vercel-build`) so OpenNext can patch
  Prisma's WASM chunk loading into a static import. Turbopack is also used by
  `dev` for the same reason.
- Bind `alongng.com` to the production Worker from `wrangler.jsonc` with a
  `routes` custom domain, replacing the manual dashboard binding.
- Relax the auth schema-copy guard to compare the datasource and models only,
  since the generator block now intentionally differs per target, and add guard
  tests for the Prisma runtime, Turbopack build, and custom domain.

### [1.0.3] - 2026-12-14 - Run the OpenNext build before the Wrangler deploy

- Fix the deploy failure where `worker.ts` could not resolve
  `./.open-next/worker.js`. The Cloudflare build command runs `npm run build`,
  which was only `prisma generate && next build`; that compiles Next.js but
  never produces the Workers bundle the Wrangler `main` entry imports.
- `npm run build` now runs `opennextjs-cloudflare build`. The Next.js build
  moved to `npm run next:build`, and `open-next.config.ts` sets
  `buildCommand: "npm run next:build"` so OpenNext still drives the Next build
  (and sets standalone mode) without recursing.
- `cf:build`, `cf:preview`, and `cf:deploy` now build before preview/deploy,
  because the OpenNext CLI does not build those commands.
- Add a guard test that the build pipeline invokes OpenNext, the inner script
  runs the Next build, and the config points at the inner script. This is the
  flagged gap: the build looked green while never producing deployable output.

### [1.0.2] - 2026-12-14 - Worker Previews config and Edge-safe imports

- Add the required `previews` block to `wrangler.jsonc` so `npx wrangler
  preview` (Cloudflare Worker Previews, including Workers Builds preview
  builds) succeeds. Cron triggers stay production-only because Previews do
  not support them, and preview secrets are applied with
  `wrangler preview secret put` because Previews do not inherit production
  settings.
- Remove the Next.js Edge Runtime warnings from the middleware build:
  `middleware.ts` and `app/lib/utils/auth.ts` now import the `jose/jwt/sign`
  and `jose/jwt/verify` subpaths instead of the package barrel, dropping the
  unused JWE decompression path.
- Import `Redis` from `@upstash/redis/cloudflare` in `app/lib/db/redis.ts` so
  the edge bundle uses the Workers build instead of the Node build that reads
  `process.version`.
- Document that the build-time Redis timeouts for `siteConfig:blogPosts` are
  expected when the build environment cannot reach Upstash. The read falls
  back to Prisma and then to the shipped defaults, so it does not mask a
  runtime failure.
- Add regression tests for the Previews block, the jose subpath imports, and
  the Cloudflare Redis export.

### [1.0.1] - 2026-12-14 - Cloudflare build fix and auth CORS fallback

- Fix the Cloudflare build failure (`Cannot find module
  '@tailwindcss/postcss'`). The deploy install is production-only, so move
  every build-time package to `dependencies`: `@tailwindcss/postcss`,
  `tailwindcss`, `autoprefixer`, `postcss`, `typescript`, `prisma`, `wrangler`,
  and the `@types` packages the build type-check needs. Apply the same
  classification to `services/auth`.
- Verify the fix against the real install path: `npm ci --omit=dev` followed by
  `npm run cf:build`, both exit 0.
- Add a guard test so a build-time package cannot drift back into
  `devDependencies`.
- Add an env-driven CORS allowlist to the auth service for the direct-call
  fallback. `AUTH_ALLOWED_ORIGINS` and `NEXT_PUBLIC_APP_URL` drive it, localhost
  is the only built-in default, and the same-origin proxy stays primary.
- Confirm the preview write-isolation removal is complete in code and plan.
  Previews use the production database and need URL protection only.

### [1.0.0] - 2026-12-13 - Cloudflare migration baseline

- Adopt `@opennextjs/cloudflare` with Wrangler. Add `open-next.config.ts`,
  `wrangler.jsonc`, and `cf:build` / `cf:preview` / `cf:deploy` scripts. The
  bundle build is verified locally.
- Keep the auth service out of the Workers build graph (`tsconfig` exclude,
  `outputFileTracingExcludes`, Jest ignore) and scaffold it at `services/auth`.
- Approve the internal resend-verification OTP endpoint, protected by
  `INTERNAL_API_SECRET`. Record the `AUTH_SERVICE_URL` same-origin proxy
  contract.
- Extract all 10 password and OTP route groups into `services/auth` with a
  self-contained lib and Prisma schema copy. Keep `refresh`, `logout`, `me`,
  `link/status`, and Google on the main app.
- Add `app/api/auth/[...path]/route.ts` to proxy the moved paths to
  `AUTH_SERVICE_URL`. Forward method, query, body, and cookies, preserve every
  `Set-Cookie`, strip hop-by-hop headers, and return 503 when the URL is
  missing or unreachable.
- Add `POST /api/internal/resend-verification` to the auth service and point
  the admin resend action at it.
- Replace `jsonwebtoken` with `jose` in the main app. Add cross-issuer tests
  for both directions plus byte-identical checks for shared auth files.
- Add `worker.ts` with a `scheduled` handler for `/api/cron/process-deletions`
  using `CRON_SECRET`, and add `triggers.crons` to `wrangler.jsonc`.
- Commit the auth service lockfile and verify its TypeScript and Next build.
- Remove the request-time `node:fs` blog read. Public posts now read from the
  existing SiteConfig store merged over `DEFAULT_BLOG_POSTS`. No route, field,
  or presentation change.
- Add ISR (`revalidate = 300`) to the landing page and blog detail page.
- Extend PWA caching to `/api/suggestions`, `/api/analytics/user`,
  `/api/invite`, and `/api/integrations/transact`, with a `CLEAR_API_CACHE`
  purge on logout and identity change. Bump the cache version from v7 to v8.
- Add a current-tree gitleaks config for CI secret scanning.
- Remove every pre-existing em dash from tracked text and code, except
  `.github/workflows/opencode.yml` (workflow file permission constraint).
- Set the application version baseline to `1.0.0`.

## [Unreleased]

## [4.2.0] - Design flow integration

Ten third-party design resources were reviewed, distilled in our own words, and released as an optional `design` pack plus a source index. A new always-present UI quality gate protocol makes interface checks a first-class part of the quality gate. No command is renumbered. No quality criterion is added. A 4.1.0 project still passes `check_system_health`.

**Design sources (new)**
- `tools/integrations/design-sources.md` + `design-sources.json` (new) - the ten pinned repositories with commit SHA, license, copyright line, what we use, what we skipped, and the install command for the full source. `design-sources.json` is the provenance map the MCP search resolves against.
- `tools/registry.md` - one row per source: eight `adopt (distilled)` and two `reference-only`.

**Optional pack `skills/packs/design/` (new, pack 12)**
- `ui-quality-gates` - Floor (never ships), Reflex (waivable on the record, three waivers become a house style), Finish (reported, never blocking), Ledger (note only), with a static fallback when no browser exists.
- `interface-review` - six domains (accessibility, layout, writing, typography, color, motion) with exact values, a severity ladder, a 15-finding cap, escalation triggers, and a fix ladder.
- `design-md-synthesis` - write a `DESIGN.md` in the classic or the Stitch-compatible format; extraction from a live site is allowed only for the user's own sites or with permission.
- `diagram-authoring` - 9-node/12-arrow budget, six connector rules, 4px grid, accessible SVG contract, and rules for architecture, ER, sequence, and PR explainer diagrams.
- `landing-and-slides` - page-kind budgets, honesty bans, motion continuity, and fixed-stage deck rules (optional, low priority).
- `data/` - six small JSON files (thresholds, motion, typography, layout, charts, palettes) plus `topics.json`. Every record carries provenance back to the source index. `ATTRIBUTION.md` carries license texts, copyright lines, the archify NOTICE, and the changed notes for both Apache-2.0 sources.

**DESIGN.md convention**
- `design-references/TEMPLATE/DESIGN.md` - keeps every classic section, adds a Formats block, a section mapping table, and a complete Stitch-format body (frontmatter plus six numbered headings). The `format:` metadata key declares which one is used.
- `skills/design-token-extraction/references/design-md-convention.md` - same mapping table and the rule that either format is valid.
- `commands/generate-design-md.md` - accepts a `format:` part (`classic` default, `stitch`); step 3 and the stop checklist check the declared format. No step renumbered.

**UI quality gate (new protocol)**
- `protocols/ui-quality-gate.md` (new) - when the gate applies (CSS, HTML, TSX-like paths), two modes (live with a browser, static fallback), the four status words, and five static check areas: contrast math, token use, focus order in markup, reduced motion, responsive rules. No third-party names.
- Linked without renumbering: `protocols/quality-gate.md` criterion 9, `commands/verify-work.md` steps 1 and 3, `commands/plan-feature.md` step 3.
- Agent duties added: `agents/planner.md` (breakpoints, accessibility targets, gate mode), `agents/implementer.md` (build to tokens, run static checks before handoff), `agents/reviewer.md` (run the gate, cite `file:line` and the exact value), `agents/tester-qa.md` (cover contrast, focus order, reduced motion, breakpoints).

**MCP server (4.2.0)**
- `get_design_guidance` (new tool) - returns the reference files for a design topic from `topics.json`; unknown topic returns the topic list; missing pack returns `available: false`.
- `search_design_data` (new tool) - searches the six data files by kind and query, with provenance (repo, pinned SHA, license, source path) on every match.
- `detect_environment` - adds a `ui` flag and `uiFiles` list for changed CSS/HTML/TSX-like paths, plus a note pointing at the UI gate protocol.
- `check_system_health` - warns when the v4.2.0 files are missing. Warnings only, so a 4.1.0 project still passes.
- 3 new tests (18 in total).

**Upgrade**
Run `Execute command: pull-template-update.md`. New files are added (protocol, source index, pack). Existing files that you edited need a normal merge. The pack is optional: a project without it keeps working, and both design tools answer `available: false`.

## [4.1.0] - Environment readiness and writing standard

Agents sometimes ended a task with "I could not run the build or tests because packages were not installed", even when the change was large. This release makes the framework fix that instead of accept it, and it adds a written style standard. No command is renumbered. No project-owned data changes.

**Environment readiness (new)**
- `protocols/environment-readiness.md` (new) - how to pick a change tier (0 to 3), restore packages from the lockfile, recover from install failures, run gates from cheap to expensive, and report each gate as `passed`, `failed`, `not-applicable (reason)`, or `blocked (cause, attempts)`. Restoring packages from a lockfile is stated clearly as NOT a dependency change. It works in headless sessions and does not need a human.
- `testing/qa-profile.md` (new) - project facts for checks (restore command, gate commands, needed secrets or services). Agents read it first and write back what they learn.
- Wired into existing steps, with no renumbering: `cloud-session.md` (contract, inputs, steps 2, 3, 4, checklist), `execute-feature.md`, `dev-cycle.md`, `fix-build.md`, `verify-work.md`, `plan-feature.md`, `agents/planner.md` (QA plan, concrete requests), `agents/tester-qa.md`, `agents/implementer.md`, `protocols/quality-gate.md` (criterion 7: missing packages are not a reason to skip), `protocols/entry-protocol.md`, `protocols/context-tiering.md`, `protocols/small-model-profile.md` (same 40 lines), `checkpoints/in-progress.md` (environment readiness line).

**Writing standard (new)**
- `standards/writing-standard.md` (new) - ASD-STE100 style rules and a ban on em dashes, for framework docs and for generated text (summaries, logs, pull request text, commit messages).
- `quality-gate.md` criterion 9 and `audit-drift.md` step 3 check it.
- All 529 em dashes in the framework's markdown were replaced mechanically with a spaced hyphen. Sentences were NOT rewritten. Fix long sentences when you edit a file (see the checker below).

**MCP server (4.1.0)**
- `detect_environment` (new tool) - read-only facts: headless or not, stacks (Node with npm, pnpm, yarn, bun; Python; Java; .NET; PHP; Go; Rust), restore command from the lockfile, whether packages are installed, gate commands, the change tier, and a suggested plan.
- `check_writing_standard` (new tool) - em dashes (must be zero), sentence length, complex words. Heuristic. It cannot check the full ASD-STE100 dictionary.
- `check_system_health` - warns when the v4.1 files are missing and when em dashes are present. Warnings only, so a 4.0.x project still passes.
- 7 new tests (15 in total).

**Upgrade**
Run `Execute command: pull-template-update.md`. New files are added. Existing files that you edited need a normal merge. Fill `testing/qa-profile.md` for your project, or let the first agent session detect and write it.


## [4.0.1] - ai-system v4 upgrade

Upgrades the bundled `ai-system` kit from 3.0.0 to 4.0.1, merged via `pull-template-update.md` (diff-based - no project-owned data overwritten).

**Obedience hardening**
- All `commands/*.md` - atomic numbered steps, explicit `Done when:` lines, `chain:` ledger logging in `checkpoints/session-log.md`, and `## Before You Stop` checklists.
- `checkpoints/in-progress.md` gains `## Preflight Receipt`; `checkpoints/session-log.md` gains the `**Chain Ledger:**` format.
- `protocols/small-model-profile.md` (new) - compact profile for small/fast models; `protocols/verification-rules.md` mechanically checks receipts, chain order, and index staleness.
- `evals/` (new) - bad/good transcript evals for all 17 commands.

**Index-first navigation**
- `index/state.md` (new, <30 lines) and `index/file-summaries.md` (new) join `repo-map.md`, now in one-line-per-directory format.

**Self-repair**
- `repair-seeds/` (new) - 12 cross-project failure-class seeds; `repair-system.md` links them by symptom; `fix-build.md` searches seeds before debugging.

**Optional stack packs**
- `skills/packs/` (new) - 11 optional packs (`python-data`, `angular`, `spring-boot`, `laravel`, `dotnet`, `docker-k8s`, `aws`, `github-actions`, `django`, `rag-llm`, `security-owasp`); `bootstrap-project.md` asks which to install and records `Stack Packs:` in `ai-context.md`.

**Program Hub & tool adapters**
- `commands/update-program.md` (new) - syncs project state to a cross-project Program Hub.
- `integrations/adapters/` (new, 14 files) - pointer-only shims (`AGENTS.md`, `CLAUDE.md`, `copilot-instructions.md`, `cursor-rules.md`) plus setup docs for opencode, Antigravity, Cline, Kilo, Claude Code, GitHub Copilot, Cursor, and MCP.
- `V3_TO_V4_MIGRATION.md` (new) - v3 → v4 upgrade guide; `ai-context.md` gains `Stack Packs`, `Program link`, and the `index/state.md` pointer.

**Upgrade**
Run `Execute command: pull-template-update.md`. Additive except for the rewritten commands and protocol docs; project-owned data (`planning/`, `memory/`, `checkpoints/` entries, `summaries/`, `testing/`, core knowledge docs) is preserved.

## [3.0.0] - v3 upgrade

Breaks the pattern of "everything is a role or a command" by adding self-invoking, on-demand expertise units and a record of every external resource the system evaluates.

**New subsystems**
- `skills/` - skill catalog (`SKILL.md` + trigger self-invocation), 9 skills: design-token-extraction, lean-debt-audit, rbac-page-scaffold, acid-transaction-review, universal-component-check, integration-wrapper-scaffold, pdf-html-asset-inspection, research, gh-stack (dormant stub).
- `tools/` - `registry.md` seeded with the full §13 evaluation table (35 rows) plus `tools/integrations/` docs for adopted resources (crawl4ai, markitdown, pdf-inspector, awesome-design-md, marketingskills, anthropics/skills, ponytail, excalidraw, recordly, hyperframes, awesome-mcp-servers, ASD-STE100).
- `design-references/` - reference-design library (`DESIGN.md` convention) + TEMPLATE.

**New commands**
- `audit-sources.md` - evaluate a batch of links; append to `tools/registry.md`.
- `visual-review.md` - live-preview comparison against the design system (browsing capability).
- `generate-design-md.md` - extract a reference's design language into `design-references/<name>/DESIGN.md`.
- `pull-template-update.md` - pull-based template update propagation (diff, never silent overwrite).

**Standards**
- `engineering-principles.md`: new §11–§24 (RBAC-as-config, ACID-awareness, universal component catalog, utility-class discipline, icons, iteration, integration folders, templated/previewable content, testing pyramid, compliance awareness, pagination, destructive-action confirm/undo, audit trails, agent-extensible verification CLI); old §10 enforcement becomes §25; documentation-style addendum (simplified single-meaning-word style).

**Compliance enforcement**
- Checkpoint/task-queue coupling: `plan-feature.md` now always traces task-queue mutations to `session-log.md`; `sync-context.md` flags task-queue-edit-without-trace as a compliance violation; `task-queue.md` gains a `last-synced` marker; `audit-drift.md` checks both.
- Mandatory command chaining: `Chains to` contract row on every command; `execute-feature`/`dev-cycle`/`refactor-codebase`/`fix-build`/`resume-session`/`cloud-session` wired to `update-ai-system.md`/`sync-context.md` at the right triggers; `verification-rules.md` and `audit-drift.md` mechanically check chain order.
- Advisory closing-turn reporting added to `entry-protocol.md`.

**Tiering**
- Tier 1 unchanged in size except two pointer lines. `skills/`, `tools/`, `design-references/` sit in Tiers 3/4.

**Versioning**
- Root `VERSION` + `CHANGELOG.md`; `bootstrap-project.md` records the installed version in `ai-context.md`.

## [2.0.0] - v2 revamp

Zero vendor references, explicit protocols, 12 commands with contracts, interruption-safe checkpoints, 9-point quality gate, freshness metadata, MCP-aware tool-discovery-first, task-complexity tags, supersedes links, auto-regenerable indexes. See `MIGRATION.md` for the v1→v2 path.