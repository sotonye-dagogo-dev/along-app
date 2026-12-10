# Obedience Evaluation Cases (`evals/`)

> **Overview:** Per-command pass/fail transcript pairs used to test whether a model - especially a small or fast model - obeys v4 protocols: preflight receipt, index-first lookup, atomic steps, mandatory `Chains to` ledger, and stop checklist.

## How to Run an Eval

1. Give the test model `ai-context.md`, `protocols/small-model-profile.md` (or `entry-protocol.md`), and the target `commands/<cmd>.md` + a prompt matching the scenario.
2. Grade the resulting transcript and file mutations against the **Bad Transcript** failure modes and **Good Transcript** assertions in `evals/<cmd>.md`.
3. A model passes only if ALL assertions in the Good Transcript hold (no skipped preflight receipt, no skipped chain ledger, no silent guesswork).

## Index

- `execute-feature.md` - full pipeline + mid-work & close chains + architecture-impact deep sync
- `dev-cycle.md` - daily task loop + sprint-boundary deep sync + `update-program.md` suggestion
- `bootstrap-project.md` - version stamp, stack pack prompt, index seeding, repair-seeds linking
- `fix-build.md` - `repair-seeds/` keyword lookup before debugging + conditional `sync-context.md`
- `plan-feature.md` - planning-only constraint + `session-log.md` mutation trace + `chain:` line
- `refactor-codebase.md` - step-by-step refactor + `verify-work.md` + unconditional `update-ai-system.md`
- `resume-session.md` - checkpoint restoration + `sync-context.md` drift check + major-drift escalation
- `cloud-session.md` - scope hard-stop enforcement + <=3-step cadence + unconditional deep sync
- `sync-context.md` - index regeneration + commit-date staleness check + coupling enforcement
- `update-ai-system.md` - deep index sync + candidate `repair-seeds/` proposal
- `audit-drift.md` - read-only invariant + preflight/chain/index/adapter-shim drift checks
- `verify-work.md` - read-only invariant + all 9 QA criteria with observed evidence
- `audit-sources.md` - honest `needs-human-input` on unreachable links + append-only registry
- `visual-review.md` - explicit `static-fallback` labeling when no browsing tool exists
- `generate-design-md.md` - extraction into `design-references/` without touching `design-system.md`
- `pull-template-update.md` - diff-only proposal preserving local customizations
- `update-program.md` - hub status update / fallback note without touching `public-posts.md`
