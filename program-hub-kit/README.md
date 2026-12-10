# Program Hub (cross-project layer)

> **Overview:** `ai-system` runs inside one project. The Program Hub sits above all projects. It holds the career program: skill gaps, project registry, roadmap, learning log, and the build-in-public tracker. Copy this folder ONCE into a hub repo (suggested: `sotonye-dagogo-dev/program-hub`). Do not copy it into every project.

## Why it exists

- One source of truth for the human and for every AI tool.
- Each project's `ai-context.md` links to the hub, so a tool in any repo can see the bigger goal.
- Updates are continuous: `commands/update-program.md` (in `ai-system`) writes progress back here.

## Files

| File | Purpose | Edited by |
|------|---------|-----------|
| `roadmap.md` | Phases, AI-adjusted timeline, current phase | Human + `update-program` |
| `skill-gap-matrix.md` | Skill -> project that proves it -> status | `update-program` |
| `project-registry.md` | Every project: stack, status, repo, PRD link | `update-program` |
| `learning-log.md` | Append-only record of what was studied | Human (agents may append on request) |
| `public-posts.md` | Build-in-public tracker | **Human only** |
| `prds/TEMPLATE.md` | PRD template (human and model readable) | Human |
| `learning/` | Study paths per project | Human + agents |

## Hard rules for any AI tool

1. Read `roadmap.md` and `project-registry.md` before planning cross-project work.
2. Never draft, rewrite, or suggest wording for `public-posts.md` entries. The owner writes all public posts. An agent may only record that a post exists (date, platform, link).
3. Never delete history. Append, or mark `superseded-by`.
4. Mark every status with a date (`YYYY-MM-DD`).
5. If hub and repo disagree, trust the repo, then flag the hub entry as stale.
