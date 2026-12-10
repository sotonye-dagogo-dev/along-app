# State

> **Metadata**
> - last-updated-by: execute-feature 2026-12-10 (Sprint 94: kit 4.0.0 -> 4.2.0 + MCP server 4.2.0 - closed)
> - last-verified-against-code: 2026-12-10 (tsc 0, jest 122/122 suites 1301/1301, mcp 18-test suite, stdio smoke)
> - staleness-policy: regenerated on every sync-context run; <30 lines

> **Overview:** Snapshot of current working state so agents can orient without re-reading the repo.

---

- **Current sprint:** Sprint 94 - ai-system kit 4.0.0 -> 4.2.0 + MCP server 4.2.0 - **complete, QA green, checkpoint closed** (2026-12-10).
- **Checkpoint:** `checkpoints/in-progress.md` empty (no active work); next directive comes from `planning/task-queue.md`.
- **Drift check (2026-12-10):** minor at resume (index lag only) - reconciled by the closing sync. No code, schema, or API drift.
- **Kit version:** `ai-context.md` records `installed-ai-system-version: 4.2.0`; `VERSION` is `4.2.0`. Next pull compares against upstream `default-template`.
- **Kit additions now live:** `protocols/{ui-quality-gate,environment-readiness,small-model-profile}.md`, `standards/writing-standard.md`, `testing/qa-profile.md` (filled with this project's gates), `tools/integrations/design-sources.*`, `skills/packs/design/**` (pack 12).
- **Workflows:** `ci.yml` (project) + `opencode.yml` (now collaborator-gated) + `antigravity.yml` / `cline.yml` / `kilo.yml` (comment-triggered, inert unless used).
- **MCP server:** `mcp-server/` at 4.2.0 from `Sotonye0808/ai-system-template`; 15 tools; `check_system_health` returns `ok: true` with one warn (3121 em dashes in project-owned docs).
- **Router:** App Router only (`app/layout.tsx`; no `pages/`). **Package manager:** npm. **Runtime:** Node v22.20.0.
- **Last green QA (2026-12-10):** tsc 0; jest 122/122 suites 1301/1301; `mcp-server` 16/18 in-project (2 template-only self-checks, 18/18 upstream); stdio smoke 15 tools.
- **Open follow-ups:** fill/refresh `testing/qa-profile.md` when scripts change; decide whether to sweep the **3005 em dashes** in project-owned docs (kit files are at zero); GA4 `trackAnalyticsEvent` call sites still unwired (Sprint 93).
- **Next action:** pick the next directive from `planning/task-queue.md`.
