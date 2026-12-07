# Tool Adapters

> **Non-normative, outside the vendor-neutral core.** `ai-system/` never names a tool. Adapters live here, in `integrations/`, so the core stays neutral.

## Goal

Every tool starts from the same entry point: `ai-context.md`, then `ai-system/protocols/entry-protocol.md`. An adapter is a thin shim that makes a given tool do that. It holds no project knowledge. All knowledge stays in `ai-system/`. This is how drift stays near zero.

## Adapter Rules

1. The shim contains pointers only. No copied rules. (`audit-drift.md` checks this.)
2. One shim per tool convention. Each points to `ai-context.md`, `ai-system/protocols/entry-protocol.md`, and `ai-system/protocols/small-model-profile.md`.
3. Each adapter doc lists: how the tool finds instructions, how it runs remotely (if it can), limits, and a `verified` date.
4. Tool behavior changes fast. Mark every claim `verified: YYYY-MM-DD` or `verify`.

## Files

| File | Kind | Purpose |
|------|------|---------|
| `AGENTS.md` | Shim | Generic pointer-only shim for tools that read `AGENTS.md` |
| `CLAUDE.md` | Shim | Pointer-only shim for Claude Code |
| `copilot-instructions.md` | Shim | Pointer-only shim to copy to `.github/copilot-instructions.md` |
| `cursor-rules.md` | Shim | Pointer-only shim to copy to `.cursor/rules/ai-system.mdc` or `.cursorrules` |
| `opencode.md` | Doc | Remote workflow (GitHub comment trigger, aliases, fallback chain) |
| `antigravity.md` | Doc | Antigravity IDE setup and remote options |
| `claude-code.md` | Doc | Claude Code setup and MCP wiring |
| `github-copilot.md` | Doc | GitHub Copilot setup and remote PR targeting notes |
| `cursor.md` | Doc | Cursor setup and MCP wiring |
| `mcp.md` | Doc | Exposing `ai-system` via the included stdio MCP server |
