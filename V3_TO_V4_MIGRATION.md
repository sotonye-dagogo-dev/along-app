# Migration Guide: `ai-system` v3 → v4

> For projects already bootstrapped from the v3 kit (`installed-ai-system-version: 3.0.0`). New projects should copy `ai-system-kit/` and run `bootstrap-project.md`.

---

## Summary of Changes

| Area | v3 | v4 |
| --- | --- | --- |
| Model obedience | Prose steps in `Execution`; no receipt or evals | `## Preflight Receipt` in `in-progress.md`, atomic `Done when:` steps, `chain:` ledger in `session-log.md`, `## Before You Stop` checkboxes, `protocols/small-model-profile.md`, `evals/` per command |
| Index navigation | `repo-map.md` + `dependency-graph.md` | Adds `index/state.md` (<30 lines) and `index/file-summaries.md` with git commit-date staleness check |
| Self-repair | Generic 5-item `repair-system.md` | `repair-seeds/` with 12 cross-project failure classes; `fix-build.md` searches seeds first; `update-ai-system.md` proposes new seeds |
| Stack skills | 9 core skills only | Adds optional `skills/packs/` (11 packs); core works identically with no pack installed |
| Program Hub & Adapters | Not included in v3.0 | `program-hub-kit/` (copy once into a hub repo), `commands/update-program.md`, `integrations/adapters/` pointer-only shims + adapter-drift check |
| MCP Server | None | `mcp-server/` exposing resources, command prompts, skills/packs, repair search, evals, and `check_system_health` |

---

## Upgrade Steps for an Existing v3 Project

1. **Back up `ai-system/`** before merging changes.
2. **Pull or copy new directories** from `ai-system-kit/`:
   - `ai-system/repair-seeds/` (entire folder)
   - `ai-system/evals/` (entire folder)
   - `ai-system/skills/packs/` (only if you want optional stack packs available locally)
   - `integrations/adapters/` (copy pointer shims for the AI tools your team uses)
3. **Add new files**:
   - `ai-system/protocols/small-model-profile.md`
   - `ai-system/commands/update-program.md`
   - `ai-system/index/state.md` (populate with current phase, slice, last green test, blockers - keep `<30` lines)
   - `ai-system/index/file-summaries.md` (run `sync-context.md` to generate from current codebase)
4. **Update framework files** (by diff, never overwriting project data):
   - `ai-system/commands/*.md` - atomic `Done when:` steps + `## Before You Stop` checklists
   - `ai-system/protocols/entry-protocol.md`, `context-tiering.md`, `verification-rules.md`
   - `ai-system/skills/README.md`
   - `ai-system/index/repo-map.md` (switch to one-line-per-dir/key-file format)
   - `ai-context.md` - add `Stack Packs`, `Program link`, and `index/state.md` pointer; bump `installed-ai-system-version: 4.0.1`
5. **Preserve all project-owned data**:
   - Keep your existing `planning/task-queue.md`, `planning/project-plan.md`, `memory/*`, `checkpoints/session-log.md`, `summaries/dev-history.md`, `testing/*`, `system-architecture.md`, `design-system.md`, `project-context.md`, and `repair-system.md` entries. Add the `## Preflight Receipt` section to `checkpoints/in-progress.md` and `**Chain Ledger:**` to `checkpoints/session-log.md` log format.
6. **Verify via `audit-drift.md`** (or `check_system_health` in `mcp-server/`) and run `sync-context.md` to generate `index/file-summaries.md` and `index/state.md`.
