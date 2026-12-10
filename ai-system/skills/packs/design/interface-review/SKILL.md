---
name: interface-review
trigger: a UI change or page needs a structured review before it ships
---

# Interface Review

> **Overview:** A structured review of an interface across six domains: accessibility, layout, writing, typography, color, and motion. Each domain has exact values, not vibes. Findings carry severity, and a short escalation list tells you when to stop and ask.

## When to Self-Invoke

- `verify-work.md` or a reviewer pass reaches UI judgment on changed interface files.
- A stakeholder asks "is this page good?" and needs a defensible answer.
- Before a design gate in `protocols/quality-gate.md` on UI work.

## How to Apply It

1. **Scope the review.** List the pages or components in scope. Review what changed plus anything the change touches.
2. **Walk the six domains in order.** Read the matching reference before judging:
   - `references/accessibility.md` - names, focus, targets, reflow, zoom, escalation.
   - `references/layout.md` - gaps, nesting, grid behavior, viewport units, section structure.
   - `references/writing.md` - labels, errors, empty states, banned copy, honesty.
   - `references/typography.md` - scale, line-height, tracking, measure, numeric text.
   - `references/color.md` - contrast thresholds, one-color-one-meaning, ramps, fix order.
   - `references/motion.md` - durations, easing, scale, distance, reduced motion, bans.
3. **Give each finding a severity:**
   - `high` - blocks a user task, breaks access, or states something false.
   - `medium` - visible craft problem a user will notice.
   - `low` - polish.
4. **Cap the report at 15 findings.** Rank by severity, then by how many users hit it. Say what you left out.
5. **Escalate instead of deciding** when `references/escalation.md` says the call is not yours.

## Contract

- Guarantees a finding list with `file:line`, a severity, and an exact value or threshold for every domain you checked.
- Does NOT invent brand rules the project never wrote. Does NOT pad the report past the cap. Does NOT grade a domain you could not inspect (mark it `blocked` with the cause).

Deeper material: the seven files in `references/`.
Pass/fail cases: `evals/`.
