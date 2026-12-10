# Audit Drift Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if audit criteria change

> **Overview:** Periodic deep consistency check. Compares `ai-system/` claims against actual repo state - architecture doc vs. real code structure, task-queue claims vs. git history, repair-system entries vs. whether the bug actually recurred, preflight receipts, index staleness, and adapter shims. Produces a discrepancy report. Does not fix drift - only detects and reports it.

---

## Contract

| Guarantees                                            | Does NOT                                            |
| ----------------------------------------------------- | --------------------------------------------------- |
| Detects all categories of drift between docs and code | Does not fix the drift - only reports it            |
| Produces a structured discrepancy report              | Does not make assumptions about specific AI tools   |
| Recommends which command to run for each discrepancy  | Does not modify any files                           |
| Tracks freshness metadata and index staleness         | Does not skip discrepancies that are hard to detect |
| Detects missing preflight receipts, chain/coupling, and adapter-shim violations | Does not silently fix them - only reports |

**Chains to:** `None` - read-only by contract ("does not modify any files"), the deliberately-manual escalation point. Logs `chain: audit-drift.md -> None | ran` only in its report output (does not mutate files).

---

## Required Inputs

None - operates on the full `ai-system/` directory and the repo.

## Optional Directives

```
Execute command: audit-drift.md
Directive: [focus area]

Directive: Check only architecture-level drift (system-architecture.md vs module structure)
Directive: Verify repair-system entries and adapter shims
```

---

## Execution

1. **Check preflight receipt presence.** Inspect `checkpoints/in-progress.md` and recent `checkpoints/session-log.md` entries; flag if active or recent command runs lack a `## Preflight Receipt` (command, tier files loaded, files read with first heading).
   - *Done when:* Preflight receipt compliance status is recorded.

2. **Check architecture and dependency drift.** Compare `system-architecture.md`, `index/repo-map.md`, and `index/dependency-graph.md` against actual folders and imports.
   - *Done when:* Missing or undocumented modules/dependencies are listed.

3. **Check index staleness and size.** Verify `index/state.md` is under 30 lines and compare each `last-changed` date in `index/file-summaries.md` against the file's latest git commit date. Also run `check_writing_standard` (or search `ai-system/` for the em dash character) and list the findings.
   - *Done when:* Stale summaries or oversized state files are flagged.

4. **Check task queue vs. git history.** Compare `planning/task-queue.md` completion claims against `git log`.
   - *Done when:* Uncommitted completions or untracked git work are listed.

5. **Check repair-system validity.** Verify fixes documented in `repair-system.md` still exist in code and have not regressed.
   - *Done when:* Each repair entry is marked valid or potentially regressed.

6. **Audit freshness metadata.** Check `last-verified-against-code` across `ai-system/` files against each file's `staleness-policy`.
   - *Done when:* Stale files are listed.

7. **Audit chain compliance and checkpoint coupling.** Verify `session-log.md` has `chain: <command> -> <next> | ran | skipped(<reason>)` entries matching every command's `Chains to` row, and check `task-queue.md` `last-synced` vs. `session-log.md` / `in-progress.md`.
   - *Done when:* All missing chains or untraced task-queue mutations are flagged.

8. **Audit adapter shims (adapter drift check).** Inspect `integrations/adapters/` and any installed tool shims (listed in `integrations/adapters/README.md`); flag any shim that copies `ai-system/` rules instead of containing pointers only.
   - *Done when:* Every tool shim is verified pointer-only or flagged for drift.

9. **Output discrepancy report.** Emit the Drift Audit Report (Drift Found, Compliance Violations, Index & Adapter Drift, Stale Docs, Clean Docs) without modifying any files.
   - *Done when:* Complete read-only report is returned.

---

## Before You Stop

- [ ] Preflight receipt, index staleness, chain ledger, and adapter-shim checks all ran
- [ ] Zero files were modified (read-only contract preserved)
- [ ] Each discrepancy includes severity and a recommended command (`sync-context.md` / `update-ai-system.md`)
- [ ] Closing-turn summary states audit result and recommended next command
