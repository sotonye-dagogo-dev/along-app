# ORM Schema Drift, Migration Skips & Subquery Traps (Prisma / Drizzle / TypeORM)

- **Source Project(s):** `along-app`, `harvesthub-reboot`, `homewolves`, `crelab`, `convorchestrate`, `cis_backend`
- **Keywords:** P2022, column does not exist, accelerateUrl, datasourceUrl, _journal.json, drizzle-kit, correlated subquery zero, TypeORM CLI env

## Symptom

1. Production fails with `P2022: The column (not available) does not exist in the current database` or `PrismaClientConstructorValidationError: Unknown property datasourceUrl`.
2. `db:migrate` prints success, yet new columns/backfills from the latest SQL migration never applied.
3. Drizzle correlated `COUNT(*)` subquery silently returns `0` for every row while detail drawers show real records.
4. TypeORM CLI fails with `DATABASE_URL is required` or `SASL: client password must be a string` even when `.env` is configured.
5. Restored PostgreSQL `timestamp`/`date` values shift by the runner's local timezone during cross-DB transfers.

## Root Cause

1. Schema changes shipped without generating/applying migrations (or `db push` used without baselining `_prisma_migrations`); Prisma 7+ expects `accelerateUrl` or `adapter` (mutually exclusive with `datasourceUrl`).
2. Drizzle migrator skips migrations if `_journal.json` `when` timestamp is older than `max(created_at)` in `drizzle.__drizzle_migrations` (e.g., hand-forged timestamps trailing a runtime `Date.now()` entry).
3. Drizzle raw `sql` correlated subqueries render column names unqualified (`"id"` resolves to inner table instead of outer table).
4. Standalone ORM CLIs (`prisma.config.ts`, TypeORM `data-source.ts`) do not inherit framework `ConfigModule` `.env` loading.

## Fix

1. Pair every `schema.ts`/`schema.prisma` change with a generated migration in the same commit; if using `db push`, baseline migrations (`prisma migrate resolve --applied`).
2. Never hand-forge Drizzle `_journal.json` `when` timestamps — generate with `drizzle-kit generate` and verify `when > max(remote created_at)`.
3. Replace raw correlated SQL subqueries with two-step parameterized grouped queries (`inArray(...)`) joined by a pure helper, or explicitly table-qualify every column.
4. Load `.env` explicitly inside standalone ORM CLI entrypoints; preserve temporal text via `pg-types` overrides during cross-DB exports.

## How to Verify

- Run `prisma migrate diff` / `migrate status` or inspect remote `__drizzle_migrations` row count vs local journal count.
- Add unit tests for grouped count join helpers and verify non-zero counts against real seeded data.

## Prevention

- Add a schema-drift check to QA whenever `schema.prisma` or `drizzle/schema.ts` is modified.
- Never deploy generated ORM clients before their corresponding DB migrations are applied.
