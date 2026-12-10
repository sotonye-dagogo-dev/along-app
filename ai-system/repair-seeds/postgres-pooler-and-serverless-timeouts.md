# PostgreSQL, PgBouncer & Serverless Connection Timeouts

- **Source Project(s):** `along-app`, `bed-ch`, `homewolves`, `nld`
- **Keywords:** EMAXCONNSESSION, prepared statement "s0" already exists, P1001, ENOTFOUND AAAA, directUrl, statement_timeout, Promise.race, pool exhausted

## Symptom

1. Production DB queries return 500s with `EMAXCONNSESSION`, `prepared statement "s0" already exists`, or `P1001` / hanging `prisma migrate` / `db push`.
2. Direct DB host (`db.<ref>.supabase.co`) fails locally with `ENOTFOUND` under IPv4/VPN (AAAA-only DNS).
3. Serverless routes hit `FUNCTION_INVOCATION_TIMEOUT` or `Database query timeout after 5000ms`; `Promise.race` timeouts trigger unhandled rejection crashes.

## Root Cause

1. Runtime serverless app pointed at **session-mode** pooler (max clients = pool size) instead of **transaction-mode** pooler (`:6543`), OR transaction-mode pooler used with prepared statements enabled (`prepare: true` in `postgres.js` / missing `?pgbouncer=true`).
2. DDL/migrations (`prisma migrate`, `drizzle-kit`) pointed at transaction pooler instead of `directUrl` / session-mode pooler (`:5432`).
3. Serverless pool `max: 1` with parallel `Promise.all` queries deadlocked on a single connection; client timeout (<5s) raced ahead of cold-start + server `statement_timeout`, and `Promise.race` left the losing DB promise without `.catch()`.

## Fix

1. Separate runtime pooled URL (transaction mode, prepared statements disabled: `prepare: false` / `pgbouncer=true`) from CLI migration URL (`DIRECT_URL` / session pooler `:5432`).
2. For serverless DB clients, use `max: 2`–`5`, serialize dependent queries or run sequential fetches instead of saturating `max: 1`, and set client query timeout above cold-start + server `statement_timeout`.
3. Always attach `.catch()` to losing promises in `Promise.race` timeouts, and ensure CLI scripts (`scripts/*.mjs`) explicitly load `.env` before reading `process.env.DATABASE_URL`.

## How to Verify

- Run `migrate status` against the direct/session URL and exercise concurrent requests against the pooled runtime URL.
- Simulate a slow query timeout and confirm zero `UnhandledPromiseRejection` errors in logs.

## Prevention

- Never reuse a session-mode pooler URL for serverless runtime traffic, and never run migrations over a transaction-mode pooler.
- Log the parsed DB host/port (never credentials) at startup to catch wrong pooler ports early.
