# Bootstrap Project Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on completion)
> - staleness-policy: run once per project - re-run only if project structure fundamentally changes

> **Overview:** One-time project initialization. Analyzes the actual codebase and generates all `ai-system` documentation files with project-specific content. Vendor-neutral - works with any AI tool.

---

## Contract

| What this command guarantees                                          | What it does NOT do                                       |
| --------------------------------------------------------------------- | --------------------------------------------------------- |
| Populates all ai-system files with accurate, codebase-derived content | Does not install software, modify code, or set up tooling |
| Creates freshness metadata on every file                              | Does not configure editor extensions or API keys          |
| Seeds the task queue with real, actionable next steps                 | Does not assume any specific AI product or model          |
| Produces architecture docs that reflect actual code                   | Does not invent structure that isn't there                |
| Records the installed template version for later update propagation   | Does not pull template updates itself                     |

**Chains to:** `None` - terminal, first-run only. Records `installed-ai-system-version` in `ai-context.md` and logs a `checkpoints/session-log.md` `chain:` entry (`chain: bootstrap-project.md -> None | ran`).

---

## Required Inputs

- A repository with actual code (or at minimum a defined directory structure)

## Optional Directives

```
Execute command: bootstrap-project.md
Directive: [additional context about the project]

Examples:
Directive: This is a Next.js marketplace - focus on modular service architecture
Directive: The project uses Tailwind and Ant Design - include both in the design system
Directive: This is greenfield - suggest an ideal architecture for a REST API
```

---

## Execution

1. **Scan the repository.** Detect languages, frameworks, entry points, folder structure, dependencies, and architectural patterns.
   - *Done when:* Stack, entry points, and directory tree are identified from actual files.

2. **Ask stack pack and Program Hub preferences.** Ask the owner which optional stack packs from `skills/packs/` to install (or `none`) and whether to set a Program Hub link (`program-hub-kit/README.md`).
   - *Done when:* Pack list and Program link are confirmed (or explicitly marked `none`).

3. **Write preflight receipt.** Record command, tier files loaded, and scanned root files in `checkpoints/in-progress.md`.
   - *Done when:* `checkpoints/in-progress.md` has `## Preflight Receipt`.

4. **Populate `ai-context.md`.** Fill Quick Reference (including `Stack Packs`), Key Modules, `Program link`, and Active Development Focus, and record `installed-ai-system-version: [semver from kit VERSION]`.
   - *Done when:* `ai-context.md` has zero leftover `[placeholder]` fields for detected stack items and includes the installed version.

5. **Populate index files.** Generate `index/repo-map.md` (1 line per dir/key file), `index/file-summaries.md` (1–3 lines per source file with date), `index/dependency-graph.md`, and `index/state.md` (<30 lines).
   - *Done when:* All four `index/` files reflect the scanned codebase.

6. **Populate core knowledge docs.** Fill `system-architecture.md`, `project-context.md`, `design-system.md`, `repair-system.md` (linking relevant `repair-seeds/` for the detected stack), and `testing/test-plan.md`.
   - *Done when:* Core knowledge docs reflect actual repo structure and stack.

7. **Seed planning, memory, and logs.** Populate `planning/project-plan.md`, `planning/task-queue.md` (`last-synced`), `memory/architecture-history.md`, `summaries/dev-history.md`, and `checkpoints/session-log.md` (with `chain: bootstrap-project.md -> None | ran`).
   - *Done when:* Initial task queue and session log entry exist.

8. **Stamp freshness metadata and clear in-progress.** Set `last-updated-by: bootstrap-project` and `last-verified-against-code: [YYYY-MM-DD]` on modified `ai-system/` files, then clear `checkpoints/in-progress.md`.
   - *Done when:* Metadata dates are set and `checkpoints/in-progress.md` is clear.

9. **Report findings.** Output what was generated, selected stack packs, key architecture findings, recommended first tasks, and any detected issues.
   - *Done when:* Summary report is delivered.

---

## Before You Stop

- [ ] `installed-ai-system-version` and `Stack Packs` are recorded in `ai-context.md`
- [ ] `index/state.md` (<30 lines), `index/repo-map.md`, and `index/file-summaries.md` are populated
- [ ] Matching `repair-seeds/` for the detected stack are referenced in `repair-system.md`
- [ ] `checkpoints/session-log.md` logs bootstrap completion + `chain: bootstrap-project.md -> None | ran`, and `in-progress.md` is cleared
