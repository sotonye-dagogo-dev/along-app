# Escalation and Severity (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify against the project's own review culture.

## Severity ladder

| Severity | Meaning | Report placement |
| --- | --- | --- |
| `high` | Blocks a user task, breaks access, or states something false. | Top of the report. Fix before shipping. |
| `medium` | Visible craft problem a user will notice. | Middle. Fix in this cycle. |
| `low` | Polish. | Bottom. Batch with other polish. |

## Always-high triggers

Raise to `high` regardless of how it looks:

- A contrast failure on body text or on a control's label.
- A keyboard trap or a focus order that breaks a task.
- A missing label that leaves a field unnamed.
- Invented data, a fake success state, or a claim the project cannot back.
- Horizontal scroll at 320px.
- Content that only appears after JavaScript with no fallback.

## Finding cap

- Stop at 15 findings. Rank by severity, then by how many users hit the path.
- Say what you left out: "Not reviewed: the settings screens, out of scope."
- A capped report with the tail listed beats a padded report.

## Fix ladder

Apply in order. Stop at the first step that settles the finding:

1. **Delete.** Does the element need to exist?
2. **Use the platform.** Does a native element do this already?
3. **Reuse.** Does the project already have a component or token for this?
4. **Correct the value.** Does an existing token or breakpoint cover it?
5. **Add.** Only now create something new, and record it in `design-system.md`.

## Escalate instead of deciding

Hand the call back, with your recommendation, when:

- The change alters brand identity the project has written down.
- The finding requires removing content a stakeholder approved.
- The project targets a regulated accessibility standard and the bar is unclear.
- Two product goals conflict (density vs. accessibility, speed vs. motion).
- The materiality filter says this is cross-module work: schema, public API, or async flow changes behind a UI edit.

## Offer format

When you suggest a fix outside the immediate change, offer it in three lines or fewer, and drop it after one decline. Never restate it.
