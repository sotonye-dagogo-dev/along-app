# Audit Sources Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if the registry structure or resource policy changes

> **Overview:** Evaluates a batch of external links/resources against the current `ai-system` structure and records the verdict in `tools/registry.md`. The mechanism for every "here are more tools/links" drop - one row per resource, appended, nothing lost. Re-run every time the operator supplies a new batch.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Appends one registry row per resource supplied | Does not modify any application code |
| Produces an honest verdict, including `needs-human-input` for anything it cannot reach | Does not inflate relevance to make a resource look more useful than it is |
| Creates the matching `tools/integrations/<name>.md` for adopted resources | Does not mark something `adopt` unless a file changes this session |
| Records what, if anything, now references the adopted resource | Does not make assumptions about specific AI tools |

**Chains to:** `None` mandatory. Logs a `checkpoints/session-log.md` entry on completion with `chain: audit-sources.md -> None | ran`.

---

## Required Inputs

A `Directive:` containing one or more links or resource names.

## Optional Directives

```
Execute command: audit-sources.md
Directive: [comma-separated links or resource names]

Directive: https://github.com/example/repo-a, https://example.com/tool-b, "some-name"
Directive: re-audit the free-tier infrastructure list and the MCP-server directory against the current structure
```

---

## Execution

1. **Write preflight receipt and read registry.** Write `## Preflight Receipt` in `checkpoints/in-progress.md` and read `tools/registry.md`.
   - *Done when:* Existing rows are checked so duplicates are avoided.

2. **Inspect each supplied resource.** Fetch/clone/read each resource; if unreachable (blocked, dead link, auth required), mark `needs-human-input` ("inaccessible") without guessing.
   - *Done when:* Every resource has verified observations or an explicit `needs-human-input` status.

3. **Assign one-line summary and verdict.** Classify each resource honestly as `adopt` (only if a file changes this session), `reference-only`, `reject`, or `needs-human-input`.
   - *Done when:* Every resource has a single-line summary and justified verdict.

4. **Append rows to `tools/registry.md` and create integration docs.** Append one row per resource (never editing/deleting old rows) and create `tools/integrations/<name>.md` for each `adopt` verdict.
   - *Done when:* `tools/registry.md` and any new `tools/integrations/*.md` files are saved.

5. **Log trace, clear in-progress, and report.** Append row count, adoptions, and `chain: audit-sources.md -> None | ran` to `checkpoints/session-log.md`, clear `in-progress.md`, and output the verdict table.
   - *Done when:* Session log updated, `in-progress.md` cleared, and report returned.

---

## Before You Stop

- [ ] Every supplied resource has an appended row in `tools/registry.md` (past rows untouched)
- [ ] Inaccessible resources marked `needs-human-input` without guessing
- [ ] `tools/integrations/<name>.md` created for every `adopt` verdict
- [ ] `chain: audit-sources.md -> None | ran` logged in `checkpoints/session-log.md` and `in-progress.md` cleared
