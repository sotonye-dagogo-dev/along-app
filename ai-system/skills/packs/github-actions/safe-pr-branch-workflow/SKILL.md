---
name: safe-pr-branch-workflow
trigger: Writing or modifying GitHub Actions workflows that create branches or open pull requests
---

# Safe PR & Branch Workflow

> **Overview:** Prevents automated workflows from opening PRs against `main` instead of `develop` or leaking ephemeral runner config into commits.

## When to Self-Invoke
- Creating or debugging `.github/workflows/*.yml` that check out code, run agents, or open PRs.

## How to Apply
1. Detect `develop` vs `main` dynamically before checkout (`branches/develop` API check) and set `TARGET_BRANCH`.
2. Add a post-run verification step (`gh pr view` / `gh pr edit --base "$TARGET_BRANCH"`) to catch runners that default PR base branches to `main`.
3. Restore or clean up any ephemeral session files appended during the run (`git checkout -- ...`) before staging and committing artifacts.

## Contract
- Guarantees PRs target the repo's real integration branch (`develop` when present) and stay free of ephemeral config diffs.
- Does NOT assume a third-party action honors `base_branch` without post-run verification.
