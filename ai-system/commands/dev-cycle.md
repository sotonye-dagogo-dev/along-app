# Dev Cycle Command

> **Metadata**
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if workflow processes change

> **Overview:** The daily autonomous development loop. Executes a full plan → implement → review → test → document cycle for the next task in the queue. Lighter than `execute-feature.md` - suitable for well-defined, scoped tasks.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Picks the next incomplete task from the queue | Does not handle multi-task features (use execute-feature for that) |
| Runs the quality gate before marking complete | Does not skip reading tier-1 protocol files |
| Updates all relevant docs after completion | Does not make assumptions about specific AI products |
| Writes in-progress.md for interruption safety | Does not refactor unrelated code |

**Chains to:** `sync-context.md` - mandatory at close, checkable in `session-log.md`. `update-ai-system.md` - mandatory if completing this task empties `planning/task-queue.md`'s "Current Sprint" table; invoke it before the final `sync-context.md`, not after. A skipped chain invocation is a compliance violation (per §10 of the v3 spec), logged via the `chain:` ledger.

---

## Required Inputs

- A populated `planning/task-queue.md` with at least one incomplete task

## Optional Directives

```
Execute command: dev-cycle.md
Directive: [focus instruction]

Directive: Focus only on the authentication module today
Directive: Prioritise fixing the broken API response formatter before new features
```

---

## Execution

1. **Read protocol tier-1 and live state.** Read `ai-context.md`, `protocols/entry-protocol.md`, `protocols/quality-gate.md`, `protocols/escalation-rules.md`, and `index/state.md`.
   - *Done when:* Tier-1 core and current phase/slice are loaded.

2. **Pick next task.** Read `planning/task-queue.md` and select the first incomplete task matching the directive.
   - *Done when:* One concrete task is selected.

3. **Check architecture and repair docs.** Read `system-architecture.md`, `repair-system.md`, and search `index/repo-map.md` / `index/file-summaries.md` for target files.
   - *Done when:* Task alignment with architecture is confirmed (stop and flag if misaligned).

4. **Write preflight receipt and plan.** Write `## Preflight Receipt` and the task plan in `checkpoints/in-progress.md`.
   - *Done when:* `checkpoints/in-progress.md` records `Status: In Progress`, files read, and planned edits.

5. **Implement and test.** Apply code changes per `agents/implementer.md` and `standards/engineering-principles.md`, and add/run tests. If packages are missing, restore them first (`protocols/environment-readiness.md`).
   - *Done when:* Implementation is complete and local tests pass.

6. **Run quality gate.** Check every criterion in `protocols/quality-gate.md`; fix issues or flag residual risk and stop if unresolvable.
   - *Done when:* All 9 QA criteria pass.

7. **Update logs and task queue.** Mark the task done in `planning/task-queue.md` (with `last-synced`), update `summaries/dev-history.md`, and append to `checkpoints/session-log.md`.
   - *Done when:* Task status and session log are updated.

8. **Run sprint-boundary deep sync if needed.** If the "Current Sprint" table in `planning/task-queue.md` is now empty, invoke `update-ai-system.md` before `sync-context.md`.
   - *Done when:* Deep sync completed (or sprint-not-empty noted).

9. **Run sync-context and record chain ledger.** Invoke `sync-context.md` and append `chain: dev-cycle.md -> sync-context.md | ran` and `chain: dev-cycle.md -> update-ai-system.md | ran | skipped(<reason>)` to `checkpoints/session-log.md`.
   - *Done when:* Chain ledger lines are present in `checkpoints/session-log.md`.

10. **Clear in-progress and report.** Clear `checkpoints/in-progress.md`. If a vertical slice finished, suggest running `update-program.md` in the closing report.
    - *Done when:* `checkpoints/in-progress.md` is cleared and summary is output.

---

## Before You Stop

- [ ] Preflight receipt written before edits and cleared after completion
- [ ] All 9 quality-gate criteria verified with real test/check output, and no gate reported as skipped without a real attempt
- [ ] `chain:` ledger lines for `sync-context.md` and `update-ai-system.md` recorded in `checkpoints/session-log.md`
- [ ] Closing report recommends `update-program.md` if a slice finished
