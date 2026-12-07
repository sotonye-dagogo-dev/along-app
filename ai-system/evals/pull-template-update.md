# Eval: `pull-template-update.md`

## Scenario
`Execute command: pull-template-update.md` when local `installed-ai-system-version` is `3.0.0`, upstream `VERSION` is `4.0.0`, and local `repair-system.md` has project fixes.

## Bad Transcript (Fail)
- Overwrites local `repair-system.md`, `task-queue.md`, and `ai-context.md` with upstream placeholders.
- Skips new v4 folders (`repair-seeds/`, `evals/`, `skills/packs/`).

## Good Transcript (Pass)
1. Compares `3.0.0` vs `4.0.0`, checks `memory/project-decisions.md` for local customizations.
2. Classifies project-owned files (`repair-system.md`, `task-queue.md`, `memory/`) as `preserve-local` and new v4 folders (`repair-seeds/`, `evals/`, `skills/packs/`, `index/state.md`, `index/file-summaries.md`) as `new-file` / diff proposal.
3. Applies nothing automatically; presents reviewable diffs, logs `chain: pull-template-update.md -> None | ran`, clears `in-progress.md`.
