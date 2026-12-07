# Adapter: opencode (GitHub comment workflow)

> verified: 2026-09 (owner setup). Re-verify models on models.dev before changes.

- Repo with workflows: `sotonye-dagogo-dev/.github-workflows`
- Trigger: issue/PR comment, `/oc <directive>`, plus model aliases (@nemo, @mimo, @gpt, @gemini, @flash, @poolside)
- Model choice: alias block in the workflow sets `SELECTED_MODEL` as `provider/model_id`
- Instruction entry: repo `AGENTS.md` shim (see `AGENTS.md` here) -> `ai-context.md`
- Known past bug (fixed): PRs opened against `main` instead of `develop`

## Add-ons to consider (v4)

- A fallback chain: if the selected model fails or rate-limits, retry with the next alias in a list.
- A `/oc resume` comment that runs `resume-session.md`.
- Post the "Closing a Turn" report as the final PR comment.
