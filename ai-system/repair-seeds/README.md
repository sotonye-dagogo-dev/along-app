# Repair Seeds - Cross-Project Failure Library

> **Overview:** Genericized failure classes extracted from real production, deployment, database, auth, payment, UI, and CI/CD incidents across multiple `sotonye-dagogo-dev` projects. `fix-build.md` searches this index by symptom keyword **before** debugging from scratch. `update-ai-system.md` proposes new seeds after resolved fixes (owner approves).

## Seed Index (Search by Stack or Symptom Keyword)

| Seed File | Stack / Domain | Symptom Keywords | Source Project(s) |
| --- | --- | --- | --- |
| `github-actions-pr-against-main.md` | GitHub Actions / Git | PR opened against `main` instead of `develop`, `workflows` permission rejected, base branch wrong | `.github-workflows`, `signature-app` |
| `github-actions-workflow-alias-and-rate-limit.md` | GitHub Actions / AI Runners | Model alias ignored, multiline comment parse error, provider 429/rate-limit failure, ephemeral config committed | `.github-workflows`, org runners |
| `vercel-deployment-and-monorepo-output.md` | Vercel / Monorepo / Next.js | `NEXT_OUTPUT_DIR_MISSING`, `unused_function`, `Missing script vercel-build`, CVE deploy block, Fluid Active CPU exhausted, 504 timeout | `homewolves`, `crelab`, `along-app`, `asset-mgmt` |
| `nextjs-rsc-and-hydration.md` | Next.js / React SSR | Hydration failed, Event handlers passed to Client Component, async `cookies()`/`headers()`, Edge Runtime Node API error, RSC digest 3220325878, CSP image block | `crelab`, `nld`, `asset-mgmt`, `along-app` |
| `postgres-pooler-and-serverless-timeouts.md` | PostgreSQL / PgBouncer / Supabase | `EMAXCONNSESSION`, `prepared statement "s0" already exists`, `P1001`, AAAA-only ENOTFOUND, `statement_timeout`, `Promise.race` unhandled rejection | `along-app`, `bed-ch`, `homewolves`, `nld` |
| `orm-schema-drift-and-migrations.md` | Prisma / Drizzle / TypeORM | `P2022` column does not exist, `accelerateUrl` vs `datasourceUrl`, skipped migrations (`_journal.json`), correlated subquery silent zero, TypeORM CLI `.env` missing | `along-app`, `harvesthub-reboot`, `homewolves`, `crelab`, `convorchestrate`, `cis_backend` |
| `auth-session-and-volatile-tokens.md` | Auth / Sessions / RBAC | `Unauthorized` despite sign-in, empty `Headers()`, redirect loop, reset token expired immediately, infinite dashboard loading, role enum coupling | `crelab`, `along-app`, `homewolves`, `nld`, `cis_backend` |
| `payments-and-webhooks-idempotency.md` | Payments / Webhooks | False "Booking Confirmed" without payment, `PaystackPop` undefined, ×100 kobo/Naira price bug, webhook 401/403, duplicate grants/bookings | `crelab`, `bed-ch`, `nld`, `harvesthub-reboot` |
| `external-providers-timeouts-and-env.md` | Redis / Email / Storage / APIs | 504 Redis DNS hang, false-positive email success, Cloudinary rejects PDF, QStash double-consume body, `undefined` env at module load, backend URL leaked | `along-app`, `crelab`, `harvesthub-reboot`, `signature-app`, `convorchestrate` |
| `ui-css-tokens-and-dark-mode.md` | UI / Tailwind / CSS Tokens | White-on-white dark mode text, button overflow `whitespace-nowrap`, sticky rail clips cards, Tailwind v4 `@tailwind` no output, double header chrome | `along-app`, `crelab`, `homewolves`, `harvesthub-reboot` |
| `testing-vitest-jest-and-ci-env.md` | Jest / Vitest / TypeScript / Docker | ESM `uncrypto` fails Jest, `Request is not defined`, `ERR_INVALID_URL` `/api`, `.next/types` tsc race, Windows `&&`, missing transitive Docker workspace deps | `along-app`, `harvesthub-reboot`, `homewolves`, `hr-id-card-automata`, `convorchestrate` |
| `angular-ssr-and-template-typing.md` | Angular / SSR | `window`/`getContext`/`setInterval` SSR crash, `NG0304`, `TS-998113`, `NG5`/`NG2` template type mismatch, `HttpErrorResponse.message` URL leak | `portfolio-website`, `signature-app` |

## Seed File Contract

Every file in `repair-seeds/` follows `<stack>-<symptom>.md` with:
- **Symptom**
- **Root Cause**
- **Fix**
- **How to Verify**
- **Prevention**
- **Source Project(s)**
