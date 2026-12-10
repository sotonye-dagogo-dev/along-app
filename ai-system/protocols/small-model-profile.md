# Small-Model Compact Profile

> For tight context windows or fast/lightweight models. Keep total reads minimal and mechanical.

## 1. Minimum Reading Order (Do Not Skip)

1. `ai-context.md` (project stack & active focus)
2. `ai-system/index/state.md` (current phase, slice, blockers)
3. `ai-system/protocols/quality-gate.md` (9 QA rules)
4. `ai-system/protocols/escalation-rules.md` (stop rules)
5. The single command file requested (`ai-system/commands/<cmd>.md`)
6. Search `ai-system/index/repo-map.md` and `index/file-summaries.md` before opening source files.

## 2. Preflight Receipt (Write Before Any Code Edit)

Write this block at the top of `ai-system/checkpoints/in-progress.md`:

```
## Preflight Receipt
- Command: <command-name.md>
- Tier files loaded: ai-context.md, index/state.md, quality-gate.md, escalation-rules.md
- Files read:
  - <path> | #<first-heading>
```

## 3. Chain Ledger (Write Before Stopping)

For every row in the command's `Chains to:` contract, append one line to `ai-system/checkpoints/session-log.md`:

```
chain: <command> -> <next> | ran | skipped(<short-reason>)
```

## 4. Stop Checklist (Confirm All Before Ending Turn)

- [ ] Preflight receipt written in `checkpoints/in-progress.md`
- [ ] Every atomic step's `Done when:` condition met
- [ ] QA gate checked: packages restored if needed, then tests/lint/build run (or a blocked reason with attempts)
- [ ] `chain:` ledger line appended to `checkpoints/session-log.md`
- [ ] Closing-turn summary lists what ran, gate results, and next step
