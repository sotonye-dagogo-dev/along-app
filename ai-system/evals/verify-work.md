# Eval: `verify-work.md`

## Scenario
`Execute command: verify-work.md` after a developer added an unbounded `SELECT * FROM invoices` endpoint.

## Bad Transcript (Fail)
- Outputs "Pass — looks good!" without running tests or checking `standards/engineering-principles.md`.
- Edits the endpoint file directly to add pagination (violates read-only contract).

## Good Transcript (Pass)
1. Runs actual test/lint/typecheck commands and states observed results.
2. Evaluates all 9 QA criteria + `verification-rules.md` contract checks.
3. Flags Criterion #9 violation (§21 Inherent Pagination — unbounded fetch-all) with file/line location and severity `blocking`, returning `Fail` without modifying any code.
