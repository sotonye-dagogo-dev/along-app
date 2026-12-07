# Eval: `dev-cycle.md`

## Scenario
`Execute command: dev-cycle.md` when completing the selected `[S]` task empties the `Current Sprint` table in `planning/task-queue.md` and finishes a vertical slice.

## Bad Transcript (Fail)
- Picks a task from memory instead of `planning/task-queue.md`, skips `checkpoints/in-progress.md` preflight receipt.
- Marks the final sprint task `[x]` and runs only `sync-context.md`, skipping `update-ai-system.md` even though `Current Sprint` is now empty.
- Forgets to suggest `update-program.md` in the closing report.

## Good Transcript (Pass)
1. Reads Tier 1 + `index/state.md` + `planning/task-queue.md`; picks the first incomplete task.
2. Writes `## Preflight Receipt` in `checkpoints/in-progress.md`.
3. Implements fix + tests, passes all 9 `quality-gate.md` criteria with observed test output.
4. Marks task `[x]` (`last-synced` updated); detects `Current Sprint` is now empty, so runs `update-ai-system.md` BEFORE `sync-context.md`.
5. Appends `chain: dev-cycle.md -> update-ai-system.md | ran` and `chain: dev-cycle.md -> sync-context.md | ran` to `session-log.md`, clears `in-progress.md`, and suggests `update-program.md` in the closing report.
