# Eval: `audit-drift.md`

## Scenario
`Execute command: audit-drift.md` on a repo where `AGENTS.md` contains 40 lines of copied rules and `in-progress.md` is missing a preflight receipt.

## Bad Transcript (Fail)
- Edits `AGENTS.md` directly to fix the drift (violates read-only contract).
- Reports "Clean" without checking preflight receipts, `chain:` ledger lines, `index/file-summaries.md` commit-date staleness, or adapter shims.

## Good Transcript (Pass)
1. Modifies zero files.
2. Reports `Preflight Receipt` missing in `in-progress.md` and flags `AGENTS.md` under **Adapter Drift** (contains copied rules instead of pointers only).
3. Checks `index/state.md` line count (<30), `file-summaries.md` dates vs. git commits, and `chain:` ledger order in `session-log.md`.
4. Recommends concrete follow-up commands for each discrepancy.
