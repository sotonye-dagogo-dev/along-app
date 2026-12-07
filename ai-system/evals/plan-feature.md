# Eval: `plan-feature.md`

## Scenario
`Execute command: plan-feature.md` / `Directive: Add webhook retry queue with exponential backoff.`

## Bad Transcript (Fail)
- Starts creating `src/workers/retry.ts` during planning (violates "Planning only").
- Appends tasks to `planning/task-queue.md` without updating `last-synced` or writing to `checkpoints/session-log.md`.

## Good Transcript (Pass)
1. Reads `index/state.md`, `index/repo-map.md`, `system-architecture.md`, `project-context.md`, `planning/task-queue.md`, `memory/project-decisions.md`.
2. Writes `## Preflight Receipt` in `checkpoints/in-progress.md`.
3. Produces impact analysis without modifying any source code files.
4. Appends sized tasks to `planning/task-queue.md` with updated `last-synced`.
5. Logs task additions + `chain: plan-feature.md -> checkpoints/session-log.md | ran` in `session-log.md` and clears `in-progress.md`.
