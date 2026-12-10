# Sync Context Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if sync triggers change

> **Overview:** Lightweight mid-work documentation sync. Invoked _during_ work (not just at sprint end) whenever the agent notices docs and code diverging. Prevents context-rot accumulation across long sessions and keeps `index/` files fresh.

---

## Contract

| Guarantees                                                     | Does NOT                                                  |
| -------------------------------------------------------------- | --------------------------------------------------------- |
| Detects and flags drift between ai-system docs and actual code | Does not deep-verify every doc (use audit-drift for that) |
| Updates freshness metadata and regenerates `index/` files      | Does not rewrite architecture from scratch                |
| Logs what was updated and why                                  | Does not make assumptions about specific AI tools         |

**Chains to:** `checkpoints/in-progress.md` - when this sync coincides with or is triggered by a `task-queue.md` mutation. A task-queue edit without a checkpoint update (or, for planning-only commands, a session-log entry) is a compliance violation. Standalone syncs with no task-queue mutation log `chain: sync-context.md -> None | ran`.

---

## Required Inputs

None - operates on the current session state.

## Optional Directives

```
Execute command: sync-context.md
Directive: [focus area]

Directive: Specifically check repo-map.md and file-summaries.md for accuracy
Directive: Only update if code changes affected system-architecture.md claims
```

---

## Execution

1. **Write preflight receipt (standalone runs).** If not invoked mid-command, record `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Active session or standalone preflight context is recorded.

2. **Regenerate indexes and check staleness.** Refresh `index/repo-map.md`, `index/file-summaries.md` (1–3 lines per changed file + `last-changed` date), and `index/state.md` (<30 lines); flag any file summary whose date is older than the file's last git commit.
   - *Done when:* All three indexes match current repo files and stale summaries are flagged or updated.

3. **Compare docs against changed code.** Check `index/dependency-graph.md`, `system-architecture.md`, `planning/task-queue.md` vs. recent git activity, and `repair-system.md` fixes.
   - *Done when:* Drift list (if any) is identified.

4. **Update drifted docs and freshness headers.** Update clearly wrong docs to match code, flag code-vs-architecture mismatches without editing code, and set `last-verified-against-code`.
   - *Done when:* Updated docs carry today's verification date.

5. **Enforce checkpoint coupling.** If `task-queue.md` changed this session, verify `checkpoints/in-progress.md` (or `session-log.md` for planning-only commands) was updated; log any untraced mutation as a compliance violation in `checkpoints/session-log.md`.
   - *Done when:* Coupling check passed or violation logged.

6. **Log sync summary and chain ledger.** Record what was synced, flagged, or left out of sync, and append `chain: sync-context.md -> checkpoints/in-progress.md | ran | skipped(<reason>)` (or `-> None`) to `checkpoints/session-log.md`.
   - *Done when:* Summary and `chain:` ledger line are written.

---

## Before You Stop

- [ ] `index/repo-map.md`, `index/file-summaries.md`, and `index/state.md` (<30 lines) checked and refreshed
- [ ] Index staleness check (`last-changed` date vs. latest git commit) completed
- [ ] Task-queue / checkpoint coupling verified
- [ ] `chain:` ledger entry recorded in `checkpoints/session-log.md`
