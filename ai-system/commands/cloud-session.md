# Cloud / Async Session Command

> **Metadata**
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if async session constraints change

> **Overview:** Protocol for unattended/asynchronous sessions where there is no human in the loop to interrupt bad direction in real time. Requires tighter pre-authorized scope boundaries, mandatory checkpoint cadence, and a hard stop-and-flag condition list.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Writes checkpoints at defined cadence (not just at end) | Does not proceed past hard stop-and-flag conditions |
| Includes a human-handoff summary on completion | Does not make assumptions about specific AI tools |
| Respects pre-authorized scope boundaries strictly | Does not perform destructive ops without explicit pre-authorization |
| Restores packages and runs the checks that apply, or reports a blocked gate with the cause and the attempts | Does not report QA as skipped because packages are missing |

**Chains to:** `sync-context.md` and `update-ai-system.md` - both mandatory on completion. An unattended session gets the deep sync unconditionally, every time: there is no human available later to notice drift and trigger it manually. `update-ai-system.md` runs before writing the handoff summary. A skipped chain invocation is a compliance violation (per §10 of the v3 spec).

---

## Required Inputs

- A directive with **explicit scope boundaries** (what is and is not allowed)
- Pre-authorization or explicit denial for: destructive ops, dependency changes, schema migrations, security changes
- Restoring packages from the lockfile is not a dependency change. It needs no pre-authorization (see `protocols/environment-readiness.md`)

## Optional Directives

```
Execute command: cloud-session.md
Directive: [task with explicit scope]

Directive: Refactor the user module service layer. Pre-authorized: change service files only. NOT authorized: touch database schema, add dependencies, modify auth.
```

---

## Execution

1. **Extract scope and pre-authorization rules.** Parse explicit allowed/disallowed paths and pre-auth status for destructive ops, dependencies, migrations, and security changes.
   - *Done when:* Scope boundaries and pre-auth flags are explicitly listed.

2. **Write preflight receipt and cadence header.** Write `## Preflight Receipt`, scope boundaries, pre-auth flags, and checkpoint cadence in `checkpoints/in-progress.md`. Add the environment readiness line: headless or not, change tier, restore command, and the gates to run. Take the facts from `testing/qa-profile.md` or from `detect_environment`.
   - *Done when:* `checkpoints/in-progress.md` shows `Status: In Progress`, scope boundaries, and the environment readiness line.

3. **Execute within hard-stop boundaries.** Work in sub-steps, updating `checkpoints/in-progress.md` and `checkpoints/session-log.md` at least every 3 steps; stop immediately on any Hard Stop Condition (out-of-scope file, dependency change (editing a manifest or lockfile; restoring packages from the lockfile is allowed), schema migration, security change, unclear test failure, >1 step plan divergence).
   - *Done when:* Scoped changes are finished (or stopped cleanly on a Hard Stop Condition).

4. **Run mandatory QA gate.** First restore packages if the change tier needs them and they are missing (`protocols/environment-readiness.md`). Then verify all 9 criteria in `protocols/quality-gate.md` against the scoped changes.
   - *Done when:* Quality gate results and verification commands are recorded, and every gate has a status: passed, failed, not-applicable (reason), or blocked (cause and attempts).

5. **Run mandatory `sync-context.md` and `update-ai-system.md`.** Invoke `sync-context.md`, then unconditionally invoke `update-ai-system.md` before writing the handoff summary.
   - *Done when:* Both chained commands have completed.

6. **Write handoff summary and chain ledger.** Append the human-handoff summary (attempted, completed, stopped + why, remaining work, decisions to review) plus `chain: cloud-session.md -> sync-context.md | ran` and `chain: cloud-session.md -> update-ai-system.md | ran` to `checkpoints/session-log.md`.
   - *Done when:* Handoff summary and chain ledger lines are written in `session-log.md`.

7. **Clear in-progress state.** Clear `checkpoints/in-progress.md` back to idle.
   - *Done when:* `checkpoints/in-progress.md` is clear.

---

## Before You Stop

- [ ] Scope boundaries and pre-auth flags were never violated
- [ ] Preflight receipt and <=3-step checkpoint cadence followed
- [ ] Packages were restored when needed, and no gate is reported as skipped without a real attempt
- [ ] `sync-context.md` and `update-ai-system.md` both ran unconditionally with `chain:` ledger lines in `session-log.md`
- [ ] Human-handoff summary written and `checkpoints/in-progress.md` cleared
