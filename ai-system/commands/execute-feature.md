# Execute Feature Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if pipeline steps or quality criteria change

> **Overview:** The full end-to-end feature pipeline. Takes a feature directive, runs an internal planning pass, gets explicit go/no-go confirmation, implements, runs the QA gate, updates docs, and only then marks complete. This is the "do the whole thing properly, without needing a re-prompt" command.

---

## Contract

| Guarantees                                           | Does NOT                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| Produces working, QA-verified code for the feature   | Does not change architecture without documenting it first   |
| Creates or updates all relevant ai-system docs       | Does not skip the quality gate under any circumstance       |
| Logs assumptions and decisions made during execution | Does not make assumptions about specific AI tools or models |
| Writes in-progress.md before starting risky work     | Does not proceed if the QA gate fails                       |

**Chains to:** `sync-context.md` - mandatory, mid-work and again at close, checkable in `session-log.md`. `update-ai-system.md` - mandatory when planning finds architecture impact or the originating task-queue entry is tagged `[L]`/`[XL]`; invoke it at close, not just `sync-context.md`. A skipped chain invocation is a compliance violation (per §10 of the v3 spec), logged in `session-log.md` via the `chain:` ledger.

---

## Required Inputs

A feature directive describing what to build.

## Optional Directives

```
Execute command: execute-feature.md
Directive: [feature description]

Directive: Add role-based authentication with JWT and refresh tokens
Directive: Build a configurable export module supporting CSV, PDF, and JSON
```

---

## Execution

1. **Read index and architecture docs.** Read `index/state.md`, `planning/task-queue.md`, `system-architecture.md`, `design-system.md`, and `repair-system.md`.
   - *Done when:* Current phase, task scope, and known pitfalls are in context.

2. **Check scope and prior decisions.** Verify the feature fits `project-context.md` boundaries and does not conflict with `memory/project-decisions.md`.
   - *Done when:* Scope and decision alignment confirmed (or stopped and flagged on conflict).

3. **Decompose tasks and detect architecture impact.** Break the feature into files to create/modify, test cases, and doc updates; flag whether structural changes are required.
   - *Done when:* Task list and architecture-impact boolean (`yes`/`no`) are stated.

4. **Plan architectural changes if impacted.** If architecture impact is `yes`, run `plan-feature.md` logic first and obtain explicit sign-off.
   - *Done when:* Sign-off obtained (or skipped because architecture impact is `no`).

5. **Write preflight receipt and plan.** Write `## Preflight Receipt` (command, tier files loaded, files read with first heading) and the step-by-step plan in `checkpoints/in-progress.md`. Add the environment readiness line (change tier, restore command, gates to run) per `protocols/environment-readiness.md`.
   - *Done when:* `checkpoints/in-progress.md` shows `Status: In Progress` and a complete preflight receipt.

6. **Locate targets via index.** Search `index/repo-map.md` and `index/file-summaries.md` before opening source files.
   - *Done when:* Target source files are identified from the index.

7. **Implement with role & skill discipline.** Write code per `agents/implementer.md`, `design-system.md`, `standards/engineering-principles.md`, matching `repair-seeds/`, and any triggered `skills/`.
   - *Done when:* All planned code changes are implemented.

8. **Write proportional tests.** Add unit, integration, and e2e tests per `agents/tester-qa.md` and `testing/test-plan.md`.
   - *Done when:* New tests cover happy path and failure cases.

9. **Run mid-work checkpoint and sync.** Update `checkpoints/in-progress.md` and invoke `sync-context.md` mid-work.
   - *Done when:* Mid-work `sync-context.md` result is recorded.

10. **Run mandatory QA gate.** First restore packages if they are missing (`protocols/environment-readiness.md`). Then invoke `verify-work.md`; fix any blocking/major issues found, or write a residual risk note and stop if unresolvable.
    - *Done when:* `verify-work.md` returns `Pass` (or `Conditional Pass` with zero blocking issues).

11. **Update logs and task queue.** Update `checkpoints/session-log.md`, `summaries/dev-history.md`, `planning/task-queue.md` (`last-synced`), and `memory/project-decisions.md` (if assumptions were made).
    - *Done when:* All four logs/trackers reflect the completed feature.

12. **Run deep sync if required.** If Step 3 found architecture impact or the task is tagged `[L]`/`[XL]`, invoke `update-ai-system.md`.
    - *Done when:* `update-ai-system.md` completed (or condition noted as not met).

13. **Run final sync and record chain ledger.** Invoke `sync-context.md` one final time and append `chain: execute-feature.md -> sync-context.md | ran` and `chain: execute-feature.md -> update-ai-system.md | ran | skipped(<reason>)` to `checkpoints/session-log.md`.
    - *Done when:* Chain ledger lines are present in `checkpoints/session-log.md`.

14. **Clear in-progress state.** Clear `checkpoints/in-progress.md` back to idle template state.
    - *Done when:* `checkpoints/in-progress.md` is clean.

---

## Before You Stop

- [ ] Preflight receipt was written in `checkpoints/in-progress.md` before edits
- [ ] `verify-work.md` QA gate passed with tests/checks stated, and every gate has a status (passed, failed, not-applicable, or blocked with attempts)
- [ ] `chain:` ledger lines for `sync-context.md` and `update-ai-system.md` appear in `checkpoints/session-log.md`
- [ ] `checkpoints/in-progress.md` is cleared
- [ ] Closing-turn summary lists what ran, gate results, and recommended next command
