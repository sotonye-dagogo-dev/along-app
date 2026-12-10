# `ai-system` MCP Server

Exposes the `ai-system` v4 kit (or any bootstrapped project's `ai-system/` or `.ai-system/` directory) over the **Model Context Protocol (MCP)** using stdio transport.

## Capabilities Exposed

- **Resources (`ai-system://...`):** Every Markdown doc in `ai-system/`, `ai-context.md`, and `program-hub-kit/` (when present).
- **Prompts:** Every command in `ai-system/commands/*.md` registered as an MCP prompt with an optional `directive` argument.
- **Tools:**
  - `get_orientation` - Tier 1 core (or compact `small-model-profile.md`) + `index/state.md`
  - `list_commands` / `get_command` - Discover and load command pipelines
  - `list_skills` / `get_skill` / `get_pack` - Discover and load core skills & optional stack packs (`skills/packs/`)
  - `search_repair_system` - Keyword-ranked lookup across `repair-seeds/*.md` and `repair-system.md`
  - `search_docs` - Scoped substring search across `ai-system/`
  - `list_evals` / `get_eval` - Inspect obedience eval transcripts (`evals/`)
  - `check_system_health` - Deterministic v4 compliance checks (line caps, contracts, stop lines, adapter shims, preflight receipts, vendor neutrality)
  - `detect_environment` - Read-only QA facts: headless or not, stack, restore command, installed or not, gate commands, change tier, suggested plan, UI flag for changed interface files
  - `check_writing_standard` - Em dashes, long sentences, complex words in `ai-system/` docs or given text
  - `get_design_guidance` - Reference files for a design topic from the optional `design` pack; answers `available: false` when the pack is missing
  - `search_design_data` - Searches the pack's data files by kind and query; every match carries provenance (repo, pinned SHA, license, source path)

## Installation & Running

```bash
cd mcp-server
npm install
npm test
```

Run against the template kit itself:

```bash
node mcp-server/index.js
```

Run against any bootstrapped project repository:

```bash
node /path/to/ai-system-template/mcp-server/index.js --root /path/to/your-project
```

Or pass `AI_SYSTEM_ROOT=/path/to/your-project`.

## Client Configuration Examples

```json
{
  "mcpServers": {
    "ai-system": {
      "command": "node",
      "args": ["/abs/path/to/ai-system-template/mcp-server/index.js", "--root", "/abs/path/to/project"]
    }
  }
}
```
