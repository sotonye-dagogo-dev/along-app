# Adapter: Claude Code

> **verified:** 2026-12-01 (conventions check; re-verify tool docs before relying on specifics).

## Entry

- Claude Code reads `CLAUDE.md` at the repo root (or `.claude/CLAUDE.md`) automatically at session start.
- Copy `CLAUDE.md` from this folder to the repo root as a pointer-only shim.
- Do not copy `ai-system` rules into `CLAUDE.md`. All rules live in `ai-system/`.

## Commands and Skills

- Invoke commands by asking Claude Code to read `ai-system/commands/<file>.md` (`Execute command: <file>.md`).
- Skills in `ai-system/skills/` follow the `SKILL.md` format (`anthropics/skills` spec) and can be discovered directly or exposed via the MCP server (`mcp.md`).

## MCP Integration

- Wire `mcp-server/index.js` into `.mcp.json` or Claude Code settings to expose `ai-system` commands, skills, and repair seeds as MCP tools and prompts.

## Checklist Before Adopting

- Confirm `CLAUDE.md` contains only pointers (checked by `audit-drift.md`).
- Confirm preflight receipt and `chain:` ledger lines are written to `ai-system/checkpoints/`.
