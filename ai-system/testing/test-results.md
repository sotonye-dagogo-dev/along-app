# Test Results

> **Metadata**
> - last-updated-by: execute-feature 2026-12-10 (Sprint 94: ai-system kit 4.0.0 -> 4.2.0 + MCP server 4.2.0)
> - last-verified-against-code: 2026-12-10 (Sprint 94 QA: tsc 0, jest 122/122 suites 1301/1301, mcp-server suite + stdio smoke)
> - staleness-policy: overwritten on every test run - always current

> **Overview:** Latest test run results for Along. Updated by agents after running the test suite. Gives a quick snapshot of current project health. 1301 tests currently exist across 122 suites (verified by a real `npx jest --ci --maxWorkers=2 --silent` run on 2026-12-10).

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