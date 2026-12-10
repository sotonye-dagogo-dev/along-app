# Plan Feature Command

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if architecture or planning process changes

> **Overview:** Analyzes architecture impact before any code is written. Produces a structured plan, identifies affected modules, and updates the task queue. Planning only - no implementation.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Identifies all modules affected by the feature | Does not write any implementation code |
| Produces a concrete task list with dependencies | Does not change architecture without documenting it |
| Flags risks, edge cases, and conflicts with prior decisions | Does not make assumptions about specific AI tools |
| Checks scope against project-context.md | Does not skip reading existing architecture docs |

**Chains to:** `checkpoints/session-log.md` - mandatory. A `task-queue.md` mutation with zero trace is a compliance violation (per §9 of the v3 spec). Planning-only work does not need a full `in-progress.md` checkpoint beyond the preflight receipt; the session-log entry and `chain:` ledger line are the required minimum trace.

---

## Required Inputs

A feature description.

## Optional Directives

```
Execute command: plan-feature.md
Directive: [feature description]

Directive: Implement role-based authentication with JWT and refresh tokens
Directive: Add a real-time notifications system using WebSockets
Directive: Build a configurable export module that supports CSV, PDF, and JSON
```

---

## Execution

1. **Read core planning docs and index.** Read `index/state.md`, `index/repo-map.md`, `system-architecture.md`, `design-system.md`, `project-context.md`, `planning/task-queue.md`, and `memory/project-decisions.md`.
   - *Done when:* Scope, architecture rules, and existing queue are loaded.

2. **Write preflight receipt.** Record `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Preflight receipt lists command, tier files, and files read.

3. **Analyze architecture impact and risks.** Document feature summary, affected modules, new modules/services, data flow, UI/UX alignment, risks/edge cases, and required `system-architecture.md` updates. Document a QA plan too: change tier and the gates to run, per `protocols/environment-readiness.md`. When UI work is in scope, state which checks from `protocols/ui-quality-gate.md` apply. State which mode (live or static) will run.
   - *Done when:* Impact analysis is complete without editing source code.

4. **Append concrete tasks to queue.** Add sized tasks (`[XS]`–`[XL]`) to `planning/task-queue.md` and update its `last-synced` marker.
   - *Done when:* Tasks are appended and `last-synced` is updated.

5. **Log trace and chain ledger.** Append a `checkpoints/session-log.md` entry recording tasks added + why, plus `chain: plan-feature.md -> checkpoints/session-log.md | ran`.
   - *Done when:* `session-log.md` has both the trace and `chain:` line.

6. **Clear in-progress state.** Clear `checkpoints/in-progress.md`.
   - *Done when:* `checkpoints/in-progress.md` is reset to idle.

---

## Before You Stop

- [ ] Zero implementation code was modified (planning only)
- [ ] `planning/task-queue.md` updated with sized tasks and `last-synced` marker
- [ ] `checkpoints/session-log.md` has the mutation trace and `chain: plan-feature.md -> checkpoints/session-log.md | ran`
- [ ] `checkpoints/in-progress.md` cleared
