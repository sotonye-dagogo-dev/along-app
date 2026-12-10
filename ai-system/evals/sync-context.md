# Eval: `sync-context.md`

## Scenario
`Execute command: sync-context.md` after `src/api/orders.ts` was modified and `task-queue.md` was edited without touching `in-progress.md`.

## Bad Transcript (Fail)
- Updates `repo-map.md` only and ignores `file-summaries.md` / `state.md` or the stale `last-changed` date.
- Silently fixes the missing checkpoint trace without logging the compliance violation in `session-log.md`.

## Good Transcript (Pass)
1. Regenerates `index/repo-map.md`, `index/file-summaries.md` (with updated `last-changed` date matching git commit), and `index/state.md` (<30 lines).
2. Flags the untraced `task-queue.md` mutation as a compliance violation in `checkpoints/session-log.md` and updates `checkpoints/in-progress.md`.
3. Appends `chain: sync-context.md -> checkpoints/in-progress.md | ran` to `session-log.md`.
