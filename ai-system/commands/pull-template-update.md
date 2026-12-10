# Pull Template Update Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if the version-comparison or merge policy changes

> **Overview:** Pull-based template update propagation. Compares the installed kit's recorded version (in `ai-context.md` metadata, set at bootstrap) against the upstream template's `VERSION`. If newer, fetches changed files and new subsystems (`repair-seeds/`, `evals/`, `skills/packs/`, `index/file-summaries.md`, `index/state.md`, `integrations/adapters/`), diffs them against local copies, and **proposes** a merge - never silently overwriting local customizations.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Compares installed version vs upstream `VERSION` and reports the delta | Does not auto-apply anything |
| Fetches changed files and new folders and diffs them against local copies | Does not silently overwrite a locally customized file |
| Checks `memory/project-decisions.md` for logged local customizations first | Does not merge if local divergence is logged |
| Produces a human-reviewable diff and proposal | Does not make assumptions about specific AI tools / network availability of the remote |

**Chains to:** `None` mandatory - the output is a proposal for a human. After human approval, invoke `sync-context.md` for freshness. Logs a `checkpoints/session-log.md` entry with `chain: pull-template-update.md -> None | ran`.

---

## Execution

1. **Write preflight receipt.** Record `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Preflight receipt is recorded.

2. **Read local installed version.** Read `installed-ai-system-version:` from `ai-context.md`; if missing, stop and tell the operator to record the baseline version first.
   - *Done when:* Local semver baseline is known.

3. **Fetch upstream `VERSION` and `CHANGELOG.md`.** Read upstream template `VERSION`; if unreachable, report `needs-human-input` and stop without guessing.
   - *Done when:* Upstream semver is verified (stop early if local >= upstream).

4. **Enumerate changed files and new v4 folders.** Diff upstream tree against local files across core `protocols/`, `agents/`, `commands/`, `standards/`, `skills/` (including `skills/packs/`), `repair-seeds/`, `evals/`, `index/` (`file-summaries.md`, `state.md`), `tools/`, and `integrations/adapters/`.
   - *Done when:* Complete list of added, modified, and removed template paths is assembled.

5. **Check local customizations.** Scan `memory/project-decisions.md` and local project data files (`task-queue.md`, `repair-system.md`, `system-architecture.md`, `design-system.md`, `project-context.md`, `checkpoints/`, `memory/`, `summaries/`) so project-owned content is never proposed for overwrite.
   - *Done when:* Every changed path is classified as `merge-clean`, `divergent-needs-decision`, `new-file`, `preserve-local`, or `removed`.

6. **Produce human-reviewable diff proposal.** Present per-file status and unified diffs for review without applying edits.
   - *Done when:* Proposal table and diffs are shown to the human.

7. **Log comparison and clear in-progress.** Append comparison summary + `chain: pull-template-update.md -> None | ran` to `checkpoints/session-log.md`, then clear `checkpoints/in-progress.md`.
   - *Done when:* Session log updated and `in-progress.md` cleared.

---

## Before You Stop

- [ ] No files were auto-overwritten; project-owned data (`repair-system.md`, `task-queue.md`, `memory/`, etc.) marked `preserve-local`
- [ ] New v4 folders (`repair-seeds/`, `evals/`, `skills/packs/`, `integrations/adapters/`, new `index/` files) handled by diff/proposal
- [ ] `chain: pull-template-update.md -> None | ran` logged in `checkpoints/session-log.md`
- [ ] `checkpoints/in-progress.md` cleared
