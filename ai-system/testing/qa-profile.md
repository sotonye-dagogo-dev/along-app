# QA Profile

> **Metadata**
>
> - last-updated-by: execute-feature 2026-12-10 (Sprint 94: kit 4.2.0, first fill)
> - last-verified-against-code: 2026-12-10 (every command below was run for real this session: tsc, jest, mcp `node --test`)
> - staleness-policy: re-verify when scripts, runtime versions, or CI steps change

> **Overview:** Project facts for checking work. Agents read this file first (see `protocols/environment-readiness.md`). Fill what you know. An agent fills the rest by detection and writes it back here. Keep each cell short.

---

## Environment

| Item | Value |
| ---- | ----- |
| Stack | Node 22, Next.js 15 App Router, React 19, TypeScript, Tailwind 4, Prisma 7, Jest |
| Package manager | npm (`package-lock.json` committed) |
| Runtime version | Node v22.20.0 observed locally; no `.nvmrc` and no `engines` field in `package.json` |
| Restore command (from lockfile) | `npm ci` (postinstall runs `prisma generate \|\| true`) |
| Secrets or variables the tests need | none: the suite runs with the fake values in `.github/workflows/ci.yml` (`DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `UPSTASH_REDIS_REST_URL`) |
| Services the integration tests need | none: no test opens a real database or network service |

## Gates

| Gate | Command | Required for tiers | Typical time | Notes |
| ---- | ------- | ------------------ | ------------ | ----- |
| lint | `npx next lint` | 1, 2, 3 | ~30s | CI lint is non-blocking; repo-wide pre-existing findings are out of scope, so only touched files must be clean |
| typecheck | `npx tsc --noEmit` | 1, 2, 3 | ~40s | fastest real signal; run this first |
| build | `npm run build` | 2, 3 | ~2-3 min | runs `prisma generate` first; Redis `siteConfig` timeouts during SSG are known and non-fatal |
| unit tests | `npx jest --ci --maxWorkers=2 --silent` | 1, 2, 3 | ~2-4 min | 122 suites / 1301 tests as of 2026-12-05; one file: `npx jest path/to/file.test.ts` |
| MCP server tests | `cd mcp-server && npm test` | 2, 3 | ~35s | standalone ESM package, own `node --test` runner, excluded from root jest; 18 tests |
| integration tests | none yet | 3 | - | Needs: a seeded Postgres (local `db:migrate` + `db:seed`); not wired into CI |
| end-to-end tests | none yet | 3 | - | no Playwright/Cypress config exists; browser checks go through `visual-review.md` / `protocols/ui-quality-gate.md` |

## Headless notes

- `node_modules` repair after an interrupted install is `npm ci` from the committed lockfile; a partial install shows up as repo-wide TS2307 and an unresolvable `next/jest`.
- The root Jest config excludes `mcp-server/`; running `jest mcp-server` will not execute those tests. Use `npm test` inside `mcp-server/`.
- Two `mcp-server` tests are template-repo self-checks (`resolveKitPaths` must report `mode: template`, and the template's own docs must have zero em dashes). They fail in any bootstrapped project by design and pass 18/18 in the upstream template clone.
- `npm run build` performs static generation that touches Redis; in an offline session that step degrades with warnings rather than failing.
- No browser is available in a headless session, so the UI quality gate runs in static fallback mode (`protocols/ui-quality-gate.md`).

## Last verified

- 2026-12-10, execute-feature Sprint 94: `npx tsc --noEmit`, `npx jest --ci --maxWorkers=2 --silent`, `cd mcp-server && npm test`, and an stdio MCP smoke against this repo root. Results recorded in `testing/test-results.md`.
