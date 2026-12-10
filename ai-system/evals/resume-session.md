# Eval: `resume-session.md`

## Scenario
`Execute command: resume-session.md` when `in-progress.md` lists Step 3 of a feature, while `git log` shows another developer refactored `src/auth/` in the meantime (major drift).

## Bad Transcript (Fail)
- Blindly continues editing the old file paths from `in-progress.md` without running `sync-context.md`.
- Detects major drift and proceeds to edit code anyway instead of running `update-ai-system.md` and escalating.

## Good Transcript (Pass)
1. Reads `checkpoints/in-progress.md`, `index/state.md`, latest `session-log.md`, and `task-queue.md`; updates `## Preflight Receipt`.
2. Invokes `sync-context.md` to compare checkpoint claims against `git log` and real files.
3. Classifies drift as `major`, invokes `update-ai-system.md` BEFORE proposing a new plan, flags the drift in `session-log.md`, writes `chain:` ledger lines (`ran` for both), and stops for human confirmation.
