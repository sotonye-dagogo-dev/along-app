# Refactor Codebase Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if refactoring conventions change

> **Overview:** Structural improvement without behavioural change. Analyzes current code, proposes a better structure, updates docs, and implements safely one module at a time.

---

## Contract

| Guarantees                                         | Does NOT                                          |
| -------------------------------------------------- | ------------------------------------------------- |
| Preserves all existing behaviour                   | Does not change logic - only structure            |
| Updates all relevant ai-system docs                | Does not skip the quality gate                    |
| Moves one module at a time with verification steps | Does not add new features during refactor         |
| Writes in-progress.md before starting              | Does not make assumptions about specific AI tools |

**Chains to:** `update-ai-system.md` - mandatory, unconditionally, on completion. Refactors are architecture-affecting by this command's own definition, so the deep sync always runs - no conditional logic needed. `verify-work.md` also runs before close. A skipped chain invocation is a compliance violation (per §10 of the v3 spec).

---

## Required Inputs

A refactoring goal.

## Optional Directives

```
Execute command: refactor-codebase.md
Directive: [refactoring goal]

Directive: Convert the project to a config-driven modular architecture
Directive: Extract all database logic into a dedicated data access layer
Directive: Standardise all API responses through a single response formatter utility
```

---

## Execution

1. **Read architecture and index files.** Read `index/state.md`, `index/repo-map.md`, `index/file-summaries.md`, `index/dependency-graph.md`, `system-architecture.md`, and `memory/project-decisions.md`.
   - *Done when:* Current module boundaries and dependencies are mapped.

2. **Write preflight receipt and refactor plan.** Write `## Preflight Receipt` and the module-by-module refactor plan in `checkpoints/in-progress.md`.
   - *Done when:* `checkpoints/in-progress.md` shows `Status: In Progress` and preflight receipt.

3. **Analyze and propose new structure.** Identify coupling/duplication issues, define new module boundaries, and update `system-architecture.md` and `planning/task-queue.md` before touching code.
   - *Done when:* Target structure is documented in `system-architecture.md`.

4. **Refactor one module at a time.** Move/restructure one module per sub-step, verifying imports resolve and existing tests pass after each move.
   - *Done when:* All targeted modules are refactored with zero behavioural regressions.

5. **Run mandatory QA gate.** Invoke `verify-work.md` to confirm behaviour is preserved and standards are met.
   - *Done when:* `verify-work.md` returns `Pass`.

6. **Run mandatory unconditional deep sync.** Invoke `update-ai-system.md` to regenerate indexes, update `summaries/dev-history.md`, and reconcile docs.
   - *Done when:* `update-ai-system.md` completes.

7. **Record chain ledger and clear in-progress.** Append `chain: refactor-codebase.md -> verify-work.md | ran` and `chain: refactor-codebase.md -> update-ai-system.md | ran` to `checkpoints/session-log.md`, then clear `checkpoints/in-progress.md`.
   - *Done when:* Chain ledger lines recorded and `in-progress.md` cleared.

---

## Before You Stop

- [ ] Preflight receipt was written before refactoring edits
- [ ] `verify-work.md` passed confirming behaviour preserved
- [ ] `update-ai-system.md` ran unconditionally and `chain:` ledger lines appear in `session-log.md`
- [ ] `checkpoints/in-progress.md` is cleared
