# Gate Checklist (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on it in an audit.

## Run order

1. **Read the mode.** `protocols/ui-quality-gate.md` decides live or static mode. Write the mode in the report header.
2. **Collect the changed set.** Use `detect_environment` for the `ui` flag, then list the changed CSS, markup, and component files yourself.
3. **Floor pass.** Run every Floor check in `tiers.md`. Any `failed` stops the run. Fix, then rerun.
4. **Reflex pass.** Run the Reflex checks. Waive with the three-field format where a real reason exists. Count waivers. If a pattern waives three times, write it into `design-system.md` and clear the waivers.
5. **Finish pass.** List craft findings. Do not block on them.
6. **Report.** One line per check with a status word.

## Status words

| Word | Use when |
| --- | --- |
| `passed` | You ran the check and it held. |
| `failed` | You ran the check and it broke. Give `file:line` and the exact value. |
| `not-applicable` | The check does not apply here. Give the reason in parentheses. |
| `blocked` | You could not run it. Give the cause and what you tried. |

Never write `passed` for a check you did not run.

## Report shape

```
UI gate · <mode: live|static> · <scope>
Floor     <n> passed · <n> failed (file:line each)
Reflex    <n> passed · <n> waived (check, evidence, reason) · <n> failed
Finish    <n> noted (list)
Verdict   ship | fix | blocked
```

## Common block causes

- No token file in the project, so contrast math has no declared colors. Cause: missing `design-system.md` or token file.
- Background is an image or gradient at the point of measurement. Cause: cannot compute luminance from source alone.
- No browser tool and the check needs rendered geometry (scroll width, fold position). Cause: static mode. Note which checks still need a live pass.

## Related

- Tier definitions: `tiers.md`.
- The six static check areas: `static-checks.md`.
- Protocol and modes: `protocols/ui-quality-gate.md`.
- Values as data: `skills/packs/design/data/thresholds.json`.
