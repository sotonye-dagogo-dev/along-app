# Adapter: Cursor

> **verified:** 2026-12-01 (conventions check; re-verify tool docs before relying on specifics).

## Entry

- Cursor reads `.cursor/rules/*.mdc` (with `alwaysApply: true`) or legacy `.cursorrules` at repo root.
- Copy `cursor-rules.md` from this folder into `.cursor/rules/ai-system.mdc` (with `alwaysApply: true` frontmatter) or `.cursorrules` as a pointer-only shim.
- Do not copy `ai-system` rules into Cursor rule files.

## MCP Integration

- Wire `mcp-server/index.js` into `.cursor/mcp.json` to expose `ai-system` resources, commands, and repair seeds directly to Cursor agents.

## Checklist Before Adopting

- Confirm the Cursor rule shim contains only pointers (checked by `audit-drift.md`).
- Confirm the agent writes preflight receipts to `ai-system/checkpoints/in-progress.md`.
