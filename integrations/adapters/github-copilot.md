# Adapter: GitHub Copilot

> **verified:** 2026-12-01 (conventions check; re-verify tool docs before relying on specifics).

## Entry

- GitHub Copilot reads `.github/copilot-instructions.md` automatically in IDE and coding-agent sessions.
- Copy `copilot-instructions.md` from this folder to `.github/copilot-instructions.md` as a pointer-only shim.
- Do not copy `ai-system` rules into `.github/copilot-instructions.md`.

## Remote Use

- Copilot Coding Agent on GitHub issues/PRs reads `.github/copilot-instructions.md` on the repository base branch.
- Ensure branch targeting follows the repo's active integration branch (e.g., `develop` if present, otherwise `main`).

## Checklist Before Adopting

- Confirm `.github/copilot-instructions.md` contains only pointers (checked by `audit-drift.md`).
- Verify PRs created by remote agents target the right base branch.
