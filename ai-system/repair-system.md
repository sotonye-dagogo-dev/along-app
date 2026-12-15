# Repair System - Error Knowledge Base

> **Metadata**
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set after fix verification)
> - staleness-policy: individual entries may be stale if the code has changed around them - verify fix still applies before reusing

> **Overview:** Living knowledge base of errors encountered during development, their root causes, and how they were fixed. Agents must search `repair-seeds/README.md` and this file **before** diagnosing new errors, and log every fixed bug to prevent recurrence.

---

## How to Use

- **Before debugging:** Check `repair-seeds/README.md` by symptom keyword first, then search this file.
- **After fixing a bug:** Add an entry below using the template.
- **Proposing a reusable seed:** During `update-ai-system.md`, propose generalizing recurring stack/infra fixes into `repair-seeds/<stack>-<symptom>.md` (owner approves).
- **If a fix no longer applies:** Mark the entry as `[SUPERSEDED]` and link to the new entry.

---

## Cross-Project Repair Seeds (`repair-seeds/`)

Pre-seeded from production and CI incidents across prior projects (Along, Crellab, Transact Store / HarvestHub, HICC / CIS, Homewolves, NLD, Bedroom Chapters, Asset Mgmt, Convorchestrate, Portfolio, Signature App, HR ID Card Automata, `.github-workflows`):

| Domain | Seed File |
| --- | --- |
| GitHub Actions PR base branch & permissions | `repair-seeds/github-actions-pr-against-main.md` |
| Workflow model aliases, comments & rate limits | `repair-seeds/github-actions-workflow-alias-and-rate-limit.md` |
| Vercel monorepo paths, CVEs, build cache & Fluid CPU | `repair-seeds/vercel-deployment-and-monorepo-output.md` |
| Next.js RSC boundaries, async cookies/headers, CSP & hydration | `repair-seeds/nextjs-rsc-and-hydration.md` |
| PostgreSQL poolers (PgBouncer), `directUrl` & serverless timeouts | `repair-seeds/postgres-pooler-and-serverless-timeouts.md` |
| Prisma / Drizzle / TypeORM schema drift, migrations & subqueries | `repair-seeds/orm-schema-drift-and-migrations.md` |
| Auth sessions, middleware loops & durable security tokens | `repair-seeds/auth-session-and-volatile-tokens.md` |
| Payments, client-trusted checkout & webhook idempotency | `repair-seeds/payments-and-webhooks-idempotency.md` |
| External providers (Redis/Email/Storage), timeouts & env capture | `repair-seeds/external-providers-timeouts-and-env.md` |
| UI CSS semantic tokens, Tailwind v4, sticky rails & dark mode | `repair-seeds/ui-css-tokens-and-dark-mode.md` |
| Jest / Vitest ESM/DOM mocks, `.next/types`, Windows scripts & Docker | `repair-seeds/testing-vitest-jest-and-ci-env.md` |
| Angular SSR platform guards, directives & template types | `repair-seeds/angular-ssr-and-template-typing.md` |

---

## Error Log

### [TEMPLATE]

```
## [Error Title]

**Symptom:**
[What the developer or user sees]

**Root Cause:**
[The actual technical reason]

**Fix Applied:**
[What change was made]

**Prevention:**
[How to avoid this in future]

**Files Affected:**
[list of files]

**Date:** [YYYY-MM-DD]
**Status:** [Active / Superseded]
```

---

## Cloudflare deploy fails on OpenNext Hyperdrive local proxy

**Symptom:**
`npx wrangler deploy` in Cloudflare Workers Builds exits non-zero after a
successful build with `UserError: When developing locally, you should use a
local Postgres connection string to emulate Hyperdrive functionality...`

**Root Cause:**
In an OpenNext project `wrangler deploy` auto-delegates to
`opennextjs-cloudflare deploy` unless `OPEN_NEXT_DEPLOY` is set. OpenNext's
deploy calls Wrangler's `getPlatformProxy` to enumerate bindings.
`getPlatformProxy` runs `applyHyperdriveEnvVars(config, local=true)` and throws
when a Hyperdrive binding has no `localConnectionString` and
`CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` is unset - even
though the deploy itself is remote and never opens a local database.

**Fix Applied:**
Added a loopback placeholder `localConnectionString` to the `HYPERDRIVE`
binding in `wrangler.jsonc`. It satisfies local binding enumeration only; the
uploaded Worker receives the Hyperdrive `id`, not this string. Real local
development overrides it with the env var.

**Prevention:**
Keep a placeholder on every Hyperdrive binding. The placeholder is not a
secret and must never be a real connection string. Do not remove it to "clean
up" the config: the next CI deploy will fail the same way.

**Files Affected:**
`wrangler.jsonc`, `app/__tests__/config/cloudflareMigration.test.ts`,
`ai-system/planning/cloudflare-migration.md`.

**Date:** 2026-12-15
**Status:** Active

---

## Worker Preview has no active URL

**Symptom:**
Workers Builds logs `Preview: <branch> (updated)` followed by `Note: This
Preview deployment has no active URLs`, and the pull request gets no preview
link.

**Root Cause:**
A `routes` custom domain disables the default `workers.dev` hostname, and
Worker Previews do not inherit production routes, vars, or bindings. Without
`preview_urls: true` (and, for a custom-domain route, `previews_enabled: true`)
there is no host to serve the Preview.

**Fix Applied:**
Set `preview_urls: true`. Populate `previews.vars` with every non-secret
runtime var and `previews.hyperdrive` with the approved production Hyperdrive
config, because Previews inherit nothing from the top level.

**Prevention:**
Treat `previews` as a second environment. Repeat non-secret vars and bindings,
set secrets with `wrangler preview base-config secret put <NAME>`, and remember
crons do not run in Previews.

**Files Affected:**
`wrangler.jsonc`, `app/__tests__/config/cloudflareMigration.test.ts`,
`app/lib/config/authSession.ts`, `services/auth/lib/config/authSession.ts`,
`ai-system/planning/cloudflare-migration.md`.

**Date:** 2026-12-15
**Status:** Active

---

## Universal Known Error Patterns

### React / Next.js

**Hydration Mismatch**
- Symptom: `Hydration failed because the initial UI does not match what was rendered on the server`
- Cause: Browser-only logic (`window`, `localStorage`, `Date.now()`) running during server render
- Fix: Guard in `useEffect` or client-only dynamic import (`ssr: false`)
- Prevention: Never read browser globals during initial SSR render

**Missing Key Prop**
- Symptom: `Each child in a list should have a unique "key" prop`
- Cause: `.map()` rendering without a stable unique key
- Fix: Use `key={item.id}` - a stable unique ID, never the array index

**Non-Serializable Props or Node APIs Crossing Boundaries**
- Symptom: `Event handlers cannot be passed to Client Component props` or Edge Runtime fails importing `bcryptjs`/`jsonwebtoken`
- Cause: Functions passed from Server to Client Components, or `middleware.ts` importing Node-only auth modules
- Fix: Pass serializable data only; split Edge-safe JWT verification from Node-only auth helpers (see `repair-seeds/nextjs-rsc-and-hydration.md`)

### Database / ORM / Serverless

**Connection Pool Exhausted or Prepared Statement Collisions**
- Symptom: Requests hang, `EMAXCONNSESSION`, or `prepared statement "s0" already exists`
- Cause: Wrong pooler mode (session vs transaction), missing `directUrl` for migrations, or unreleased connections
- Fix: Separate pooled runtime URL (`prepare: false` / transaction mode) from `DIRECT_URL` for CLI migrations; release connections in `finally` (see `repair-seeds/postgres-pooler-and-serverless-timeouts.md`)

**Schema / Migration Drift (`P2022` / Skipped Migrations)**
- Symptom: `The column does not exist in the current database` or migrations silently skipped
- Cause: `db push` without baselining, missing migration SQL, or hand-edited Drizzle journal timestamps
- Fix: Generate migrations alongside schema edits and verify migration status before deploy (see `repair-seeds/orm-schema-drift-and-migrations.md`)

### Configuration / External Providers

**Eager Env Capture or Blocking Provider Calls**
- Symptom: `undefined` values in production, `504` timeouts on dead Redis host, or false-positive email success
- Cause: Reading `process.env.X!` at module load, awaiting slow providers with no timeout, or swallowing errors in `.catch()`
- Fix: Read env lazily, wrap non-critical cache calls in short `Promise.race` timeouts with fallback, and await/verify critical transactional sends (see `repair-seeds/external-providers-timeouts-and-env.md`)
