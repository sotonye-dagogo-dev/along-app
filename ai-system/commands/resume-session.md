# Resume Session Command

> **Metadata**
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if resume protocol or interruption conditions change

> **Overview:** Recovers from interruption — crash, context reset, switching machines or agents. Reconstructs working state from `checkpoints/in-progress.md` + `checkpoints/session-log.md` + `planning/task-queue.md` without re-reading the whole repo. Runs a drift check before continuing.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Restores full working state from checkpoint files | Does not re-read every doc — uses checkpoint state |
| Detects drift between checkpoint state and actual repo | Does not assume the last state is still valid |
| Produces a clear "resume from here" plan | Does not make assumptions about specific AI tools |
| Flags any discrepancies found during drift check | Does not silently overwrite checkpoint data |

**Chains to:** `sync-context.md` — mandatory; Step 3's drift check **is** a `sync-context.md` invocation, not a bespoke re-implementation. `update-ai-system.md` — mandatory if drift is classified as "major"; invoke it before proposing the new plan, not after. A skipped chain invocation is a compliance violation (per §10 of the v3 spec).

---

## Required Inputs

None — reads `checkpoints/in-progress.md` automatically.

## Optional Directives

```
Execute command: resume-session.md
Directive: [additional recovery context]

Directive: I was working on the auth module — pick up from there
Directive: The context was reset mid-implementation of the export feature
```

---

## Execution

1. **Read checkpoint and live state.** Read `checkpoints/in-progress.md` (including its `## Preflight Receipt`), `index/state.md`, the latest `checkpoints/session-log.md` entry, and `planning/task-queue.md`.
   - *Done when:* Interrupted command, completed steps, and current step are known (if `in-progress.md` is empty, jump to Step 6).

2. **Update preflight receipt for resumption.** Append the resumed session's loaded files to `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Resumption preflight receipt is recorded.

3. **Run mandatory drift check via `sync-context.md`.** Invoke `sync-context.md` focused on checkpoint claims (modified files, `git log` commits since checkpoint, task-queue state, `system-architecture.md` changes).
   - *Done when:* Drift severity is classified as `none`, `minor`, or `major`.

4. **Handle minor or major drift.** If `minor`, update `checkpoints/in-progress.md` with corrected paths; if `major`, invoke `update-ai-system.md`, write a flag in `session-log.md`, propose a new plan, and stop for human confirmation.
   - *Done when:* Either minor drift is reconciled or major drift is escalated and stopped.

5. **Resume from `Current Step` and record chain ledger.** Append `chain: resume-session.md -> sync-context.md | ran` and `chain: resume-session.md -> update-ai-system.md | ran | skipped(<reason>)` to `session-log.md`, then continue from `Current Step`.
   - *Done when:* Chain ledger lines are recorded and execution resumes cleanly.

6. **Fallback when `in-progress.md` is empty.** Read latest `checkpoints/session-log.md` entry and `planning/task-queue.md`, log `chain: resume-session.md -> sync-context.md | skipped(no-in-progress-checkpoint)`, and start `dev-cycle.md`.
   - *Done when:* Fresh `dev-cycle.md` is initiated.

---

## Before You Stop

- [ ] `checkpoints/in-progress.md` preflight receipt and `index/state.md` checked
- [ ] `sync-context.md` ran for drift detection (and `update-ai-system.md` if drift was major)
- [ ] `chain:` ledger lines recorded in `checkpoints/session-log.md`
- [ ] Exact `Current Step` or new plan clearly stated
