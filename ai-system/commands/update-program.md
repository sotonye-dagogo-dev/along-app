# Update Program Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if the Program Hub layout changes

> **Overview:** Pushes this project's current state up to the Program Hub (cross-project layer). Keeps `project-registry.md`, `skill-gap-matrix.md`, and `roadmap.md` honest. Run at the end of a slice, a sprint, or a session that changed project status.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Updates only hub status fields, each with a date | Does not write or edit `public-posts.md` text |
| Marks a skill `built-and-explainable` only if the owner confirms | Does not claim a skill is learned because AI wrote the code |
| Falls back to a local note when the hub is not available | Does not delete hub history |
| Reports every change it made | Does not make assumptions about specific AI tools |

**Chains to:** `None`. It may be invoked as an optional final step after `sync-context.md` or `update-ai-system.md`. Logs `chain: update-program.md -> None | ran` in `checkpoints/session-log.md`.

---

## Required Inputs

- Path to the hub repo, OR confirmation that it is not in the workspace.

## Optional Directives

```
Execute command: update-program.md
Directive: [slice finished / status change / skill evidence]
```

---

## Execution

1. **Read project state and write preflight receipt.** Read `index/state.md`, `checkpoints/session-log.md` (latest entries), and `planning/project-plan.md`, and record `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Project status, completed slices, and preflight receipt are loaded.

2. **Locate Program Hub.** Check `Program link` in `ai-context.md`; if the hub repo is not in the workspace, jump to Step 6 fallback.
   - *Done when:* Hub path is resolved or local fallback mode is chosen.

3. **Update hub registry row.** Read hub `project-registry.md` and update this project's status, repo, PRD link, and date (`YYYY-MM-DD`).
   - *Done when:* Registry row reflects current dated status.

4. **Propose skill-matrix and roadmap updates.** Read hub `skill-gap-matrix.md` and `roadmap.md`; propose skill status changes (requiring owner confirmation for `built-and-explainable`+) and phase transitions (requiring owner approval). Never touch `public-posts.md`.
   - *Done when:* Proposals recorded or confirmed updates applied.

5. **Append owner-stated learning log.** Append to hub `learning-log.md` only what the owner explicitly states they studied.
   - *Done when:* Learning log updated (or skipped if nothing stated).

6. **Local fallback if hub is unreachable.** Write `checkpoints/program-update-note.md` with the proposed changes and instruct the owner to merge it into the hub.
   - *Done when:* Hub updated OR `checkpoints/program-update-note.md` written.

7. **Log chain ledger, clear in-progress, and report.** Append `chain: update-program.md -> None | ran` to `checkpoints/session-log.md`, clear `in-progress.md`, and report files/rows changed and items awaiting confirmation.
   - *Done when:* Session log updated, `in-progress.md` cleared, and summary output.

---

## Before You Stop

- [ ] `public-posts.md` was NEVER drafted, edited, or modified
- [ ] `built-and-explainable`+ skill statuses and roadmap changes were NOT applied without owner confirmation
- [ ] Hub updated (with dates) OR `checkpoints/program-update-note.md` written as fallback
- [ ] `chain: update-program.md -> None | ran` logged in `checkpoints/session-log.md` and `in-progress.md` cleared
