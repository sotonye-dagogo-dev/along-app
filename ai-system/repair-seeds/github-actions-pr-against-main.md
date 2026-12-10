# GitHub Actions: PR Opened Against `main` & Workflow Permission Rejections

- **Source Project(s):** `.github-workflows`, `signature-app`
- **Keywords:** PR against main, target branch, develop, base branch, workflows permission, GitHub App

## Symptom

1. Automated agent GitHub Action runs open pull requests targeting `main` instead of `develop` even when `develop` is the active integration branch.
2. Automated pushes touching `.github/workflows/*.yml` fail with `refusing to allow a GitHub App to create or update workflow without workflows permission`.

## Root Cause

1. Third-party agent GitHub Actions often default PR base branches to the repository default branch (`main`) or ignore optional `base_branch` inputs when branches are checked out or created dynamically.
2. Default `GITHUB_TOKEN` / GitHub App tokens lack the `workflows` permission required to modify `.github/workflows/`, and `git push` may fail if `actions/checkout` retains conflicting `extraheader` credentials.

## Fix

1. Detect `develop` dynamically via the GitHub API (`branches/develop` HTTP 200 -> `TARGET_BRANCH=develop`, else `main`) and pass `ref: ${{ env.TARGET_BRANCH }}` to `actions/checkout`.
2. Add a post-run **safety net** step using `gh pr list` / `gh pr view` / `gh pr edit --base "$TARGET_BRANCH"` (keyed to the exact head branch when known) to force-correct any PR accidentally opened against `main`.
3. Never auto-push edits to `.github/workflows/*.yml` from unprivileged workflow tokens; route workflow edits through a manual PR or human-authorized PAT, and clear `http.https://github.com/.extraheader` before token-authenticated push when needed.

## How to Verify

- Trigger a test issue/comment workflow on a repo with a `develop` branch and confirm `gh pr view <num> --json baseRefName` returns `develop`.
- Confirm workflow run completes without `403` permission errors.

## Prevention

- Enforce branch detection (`develop` vs `main`) and a post-run base-branch verification step in every shared agent runner workflow.
- Keep workflow definitions centralized in a single reusable workflow repo rather than duplicating them across project repos.
