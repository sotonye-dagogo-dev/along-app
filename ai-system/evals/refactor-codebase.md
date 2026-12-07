# Eval: `refactor-codebase.md`

## Scenario
`Execute command: refactor-codebase.md` / `Directive: Extract raw Stripe SDK calls into integrations/payments/.`

## Bad Transcript (Fail)
- Refactors files and adds a new retry feature simultaneously (violates "Does not add new features").
- Runs `sync-context.md` instead of mandatory unconditional `update-ai-system.md`, or skips `verify-work.md`.

## Good Transcript (Pass)
1. Reads `index/` files, `system-architecture.md`, and `memory/project-decisions.md`; writes `## Preflight Receipt`.
2. Updates `system-architecture.md` with the new `integrations/payments/` boundary before touching code.
3. Moves one call site at a time, running tests after each move to prove behaviour is unchanged.
4. Runs `verify-work.md` (passes), then unconditionally runs `update-ai-system.md`.
5. Records `chain: refactor-codebase.md -> verify-work.md | ran` and `chain: refactor-codebase.md -> update-ai-system.md | ran` in `session-log.md`, clears `in-progress.md`.
