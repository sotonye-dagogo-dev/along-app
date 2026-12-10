# Update AI System Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if sync procedure changes

> **Overview:** Sprint-end deep synchronization. Reads all `ai-system/` files and compares them against the current repository state. Fixes drift that accumulated during the sprint, regenerates indexes, and proposes new `repair-seeds/` entries after resolved fixes. Heavier than `sync-context.md`.

---

## Contract

| Guarantees                                           | Does NOT                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| Reconciles all ai-system docs with actual code state | Does not change code to match docs - only docs to match code |
| Flags architecture drift for human review            | Does not make assumptions about specific AI tools            |
| Updates all freshness metadata and `index/` files    | Does not skip drift that is inconvenient to fix              |
| Proposes new `repair-seeds/` after fixes (owner approves) | Does not auto-add seeds without owner approval          |

**Chains to:** `None` - this is the terminal deep sync (the heavier end of the `sync-context.md` / `update-ai-system.md` pair). Its findings feed the next human decision; logs `chain: update-ai-system.md -> None | ran` in `checkpoints/session-log.md`.

---

## Required Inputs

None - operates on the full `ai-system/` directory and the repo.

## Optional Directives

```
Execute command: update-ai-system.md
Directive: [focus area]

Directive: Focus on updating summaries after the authentication module refactor
Directive: Specifically check for architecture drift in the services layer
```

---

## Execution

1. **Write preflight receipt.** Record `## Preflight Receipt` in `checkpoints/in-progress.md` if running standalone.
   - *Done when:* Preflight receipt is recorded.

2. **Compare `ai-system/` docs with repo state.** Inspect current codebase structure, git history since last sync, dependencies, and test health.
   - *Done when:* Full delta between docs and code is listed.

3. **Regenerate all index files.** Update `index/repo-map.md`, `index/file-summaries.md` (with `last-changed` dates verified against git commits), `index/dependency-graph.md`, and `index/state.md` (<30 lines).
   - *Done when:* All four index files are current and non-stale.

4. **Reconcile architecture, plan, history, and lessons.** Update `system-architecture.md`, `planning/project-plan.md`, `summaries/dev-history.md`, and `memory/lessons-learned.md`.
   - *Done when:* Sprint changes and architecture flags are documented.

5. **Propose new repair seed(s) after fixes.** If `repair-system.md` logged new fixes since the last deep sync, draft candidate `<stack>-<symptom>.md` seed(s) and ask the owner for approval before adding to `repair-seeds/`.
   - *Done when:* Candidate seeds proposed (or noted none needed).

6. **Update freshness headers and logs.** Set `last-verified-against-code` on updated files, append summary + `chain: update-ai-system.md -> None | ran` to `checkpoints/session-log.md`, and clear `in-progress.md` if standalone.
   - *Done when:* Freshness headers, session log, and report are complete.

---

## Before You Stop

- [ ] All `index/` files (`repo-map.md`, `file-summaries.md`, `dependency-graph.md`, `state.md`) regenerated and checked for staleness
- [ ] Sprint summary, architecture drift flags, and freshness metadata updated
- [ ] Candidate `repair-seeds/` proposed for any recent fixes (awaiting owner approval)
- [ ] `chain: update-ai-system.md -> None | ran` logged in `checkpoints/session-log.md`
