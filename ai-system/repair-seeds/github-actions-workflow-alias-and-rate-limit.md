# GitHub Actions: Workflow Alias Failures, Ephemeral Config Leak & Provider Rate Limits

- **Source Project(s):** `.github-workflows` (`opencode-runner.yml`, `opendesign-runner.yml`), `adapters/opencode.md`
- **Keywords:** alias, model selector, multiline comment, rate limit, 429, provider failure, ephemeral AGENTS.md

## Symptom

1. Comment-triggered model selection (`@alias`) falls back to the wrong model, breaks shell parsing on multiline issue comments, or fails the run when the selected free/external provider hits rate limits (429) or capacity errors.
2. Temporary MCP or session context appended to `AGENTS.md` / tool config files gets accidentally committed onto the PR branch.

## Root Cause

1. Interpolating `${{ github.event.comment.body }}` directly inside inline shell script strings breaks on quotes, backticks, or newlines.
2. Single-model selection with no fallback list causes hard failures when a free-tier provider rate-limits or drops a model ID.
3. Appending per-run instructions to tracked files (`AGENTS.md`, `opencode.json`) without restoring them before `git add` leaks ephemeral session state into git history.

## Fix

1. Pass comment text through an `env:` binding (`COMMENT_BODY: ${{ github.event.comment.body }}`) and match aliases with double-bracket substring checks (`[[ "$COMMENT_BODY" == *"@alias"* ]]`).
2. Maintain a verified fallback model chain and re-verify model IDs against the provider registry before updating aliases.
3. Run `git checkout -- AGENTS.md <tool-config>` (or stage explicit artifact directories only) immediately after the agent step finishes and before committing.

## How to Verify

- Test comment body containing newlines, quotes, and backticks; confirm `chosen_model` matches expected alias.
- Run `git status` after cleanup step and confirm tracked instruction shims have zero uncommitted diffs.

## Prevention

- Never inline untrusted GitHub event payloads directly into `run:` bash scripts — always pass via `env:`.
- Keep pointer-only shims untouched during automated runs; clean up ephemeral runtime files before `git commit`.
