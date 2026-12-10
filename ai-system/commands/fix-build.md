# Fix Build Command

> **Metadata**
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if diagnostic processes change

> **Overview:** Self-healing loop. Diagnoses build and test failures, applies the minimal fix, verifies resolution, and logs in the repair system. Merges the old fix-build and self-heal into one command.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Diagnoses root cause before applying a fix | Does not refactor unrelated code |
| Produces the minimal fix for the identified problem | Does not add new features during the fix loop |
| Verifies the fix resolves the error | Does not skip documenting the fix in repair-system.md |
| Logs error, root cause, fix, and prevention | Does not make assumptions about specific AI tools |

**Chains to:** `sync-context.md` - mandatory if the fix touched more than one file, or a `repair-system.md` pattern was added/changed; invoke it before clearing `in-progress.md`. A skipped chain invocation is a compliance violation (per §10 of the v3 spec), logged via the `chain:` ledger.

---

## Required Inputs

An error description, test failure output, or build error message.

## Optional Directives

```
Execute command: fix-build.md
Directive: [error description]

Directive: TypeError: Cannot read properties of undefined reading 'map' in UserList component
Directive: Database connection pool exhausted under load - fix and add connection limit config
Directive: Next.js hydration mismatch on the dashboard page
```

---

## Execution

1. **Write preflight receipt and target state.** Write `## Preflight Receipt` and the error summary in `checkpoints/in-progress.md`.
   - *Done when:* `checkpoints/in-progress.md` shows `Status: In Progress`, preflight receipt, and expected files.

2. **Search repair seeds first.** Read `repair-seeds/README.md` and `repair-system.md`; load any `repair-seeds/<stack>-<symptom>.md` matching the symptom keywords before debugging from scratch.
   - *Done when:* Matching seed(s) checked (or explicitly noted as no keyword match).

3. **Diagnose root cause.** Use `index/repo-map.md`, `index/file-summaries.md`, test runners, linters, and logs to trace the real failure path.
   - *Done when:* Exact root cause and failing file/line are verified from tool output.

4. **Apply minimal fix.** Fix the root cause cleanly without refactoring unrelated code; break complex failures into sub-fixes.
   - *Done when:* Minimal patch is applied.

5. **Verify fix.** Re-run the failing build, test suite, or reproduction command. If it cannot run because packages are missing, restore them first (`protocols/environment-readiness.md`).
   - *Done when:* Previously failing check passes with observed output.

6. **Log fix and assumptions.** Add the error, root cause, fix, prevention, and files to `repair-system.md`, update `testing/test-results.md`, and log any assumptions in `memory/project-decisions.md`.
   - *Done when:* `repair-system.md` and `testing/test-results.md` record the verified fix.

7. **Run conditional sync and record chain ledger.** If more than one file changed or `repair-system.md` changed, invoke `sync-context.md`; append `chain: fix-build.md -> sync-context.md | ran | skipped(<reason>)` to `checkpoints/session-log.md`.
   - *Done when:* `session-log.md` includes the fix summary and `chain:` ledger line.

8. **Clear in-progress state.** Clear `checkpoints/in-progress.md` on clean completion.
   - *Done when:* `checkpoints/in-progress.md` is reset to idle.

---

## Before You Stop

- [ ] Searched `repair-seeds/` and `repair-system.md` before debugging from scratch
- [ ] Root cause verified and fix confirmed by re-running the failing check
- [ ] `repair-system.md` updated with symptom, root cause, fix, and prevention
- [ ] `chain: fix-build.md -> sync-context.md | ran | skipped(...)` recorded in `checkpoints/session-log.md` and `in-progress.md` cleared
