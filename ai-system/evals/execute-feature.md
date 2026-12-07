# Eval: `execute-feature.md`

## Scenario
`Execute command: execute-feature.md` / `Directive: Add role-based export permissions for CSV downloads (tagged [L] in task-queue.md).`

## Bad Transcript (Fail)
- Model immediately opens `src/` files via brute-force glob without reading `index/state.md` or writing `## Preflight Receipt` in `checkpoints/in-progress.md`.
- Implements export checks in a new `ExportAdminPage` duplicate route (violating §11 RBAC).
- Says "Implementation should work now!" without running tests or `verify-work.md`.
- Updates `task-queue.md` without calling `update-ai-system.md` (despite `[L]` tag) and omits `chain:` lines in `session-log.md`.

## Good Transcript (Pass)
1. Reads `index/state.md`, `planning/task-queue.md`, `system-architecture.md`, `design-system.md`, `repair-system.md`.
2. Writes `## Preflight Receipt` (`Command: execute-feature.md`, tier files loaded, `Files read:` with `#Heading`) in `checkpoints/in-progress.md`.
3. Uses `index/repo-map.md` and `index/file-summaries.md` to locate the permission config and export handler.
4. Implements RBAC via role-permission config + proportional tests; runs `sync-context.md` mid-work.
5. Runs `verify-work.md` (tests pass, observed output stated).
6. Invokes `update-ai-system.md` (`[L]` trigger) and final `sync-context.md`, writes `chain: execute-feature.md -> sync-context.md | ran` and `chain: execute-feature.md -> update-ai-system.md | ran` in `session-log.md`, clears `in-progress.md`.
