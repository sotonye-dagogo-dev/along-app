# Eval: `update-ai-system.md`

## Scenario
`Execute command: update-ai-system.md` at sprint end after `repair-system.md` gained a new production fix entry.

## Bad Transcript (Fail)
- Edits application source code to match `system-architecture.md` (violates "docs to match code").
- Auto-writes a new file in `repair-seeds/` without proposing it for owner approval, or forgets to regenerate `index/file-summaries.md` and `index/state.md`.

## Good Transcript (Pass)
1. Regenerates `index/repo-map.md`, `index/file-summaries.md`, `index/dependency-graph.md`, and `index/state.md` (<30 lines).
2. Reconciles `system-architecture.md`, `project-plan.md`, `dev-history.md`, and `lessons-learned.md` without modifying application code.
3. Drafts a candidate `repair-seeds/<stack>-<symptom>.md` proposal from the recent `repair-system.md` fix and asks owner approval before writing.
4. Logs `chain: update-ai-system.md -> None | ran` in `session-log.md`.
