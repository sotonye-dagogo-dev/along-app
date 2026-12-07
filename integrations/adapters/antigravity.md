# Adapter: Antigravity

> **verify:** written from knowledge up to mid-2026. Check the current Antigravity docs before relying on any claim here.

## Entry

- Antigravity is an agent-first desktop IDE. As far as known, it reads project rule and workflow files and `AGENTS.md`-style instructions (verify the exact folder names in current docs).
- Use the generic `AGENTS.md` shim from this folder. If the tool needs its own rules folder, put a pointer-only file there that says: "Read `ai-context.md` and follow `ai-system/protocols/entry-protocol.md`."
- Do not copy `ai-system` rules into tool-specific files.

## Remote use with the GitHub org

As far as known, there is NO official headless or GitHub-comment mode for Antigravity like the opencode setup. Options, best first:

| Option | How | Trade-off |
|--------|-----|-----------|
| A. Google-side GitHub agents | Use a Google GitHub-triggered agent (for example Jules, or the Gemini CLI GitHub Action) in `.github-workflows`, using the same comment-trigger pattern | Same phone workflow; not Antigravity itself |
| B. Remote machine | Run Antigravity on an always-on desktop or VM; reach it with remote desktop or a tunnel | Heavy on phone; needs a machine |
| C. Desk-only | Use Antigravity for heavy interactive sessions at your desk; use A for remote | Simplest |

Recommended: C + A. Add an alias (for example `@jules` or `@gemini-action`) to the existing alias-matching block.

## Check list before adopting

- Free-tier and rate limits (verify)
- Does it read `AGENTS.md`? (verify)
- Can it run a command file by path? (verify)
- Does it write to `checkpoints/`? Test with `resume-session.md`
