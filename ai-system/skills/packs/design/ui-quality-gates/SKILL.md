---
name: ui-quality-gates
trigger: UI work is about to be declared complete, or a UI change needs a quality verdict
---

# UI Quality Gates

> **Overview:** Tiered quality gates for interface work. Floor checks never ship with a failure. Reflex checks are defaults you may waive on the record, up to three times. Finish checks are reported and never block. The gate runs with a browser or, when none exists, from static checks.

## When to Self-Invoke

- Before marking any CSS, markup, or component work complete.
- When `verify-work.md` or `dev-cycle.md` reaches the quality gate and the change touches UI.
- When a reviewer asks whether a page is fit to ship.

## How to Apply It

1. **Pick the mode.** Read `protocols/ui-quality-gate.md`. Use live mode when a browser tool exists. Use static mode otherwise. Never claim a live check you did not run.
2. **Run the Floor first.** These fail the build:
   - Every color and font comes from a token. No literal value past the token block.
   - No `transition: all`. No animating `width`, `height`, `top`, or `left`.
   - Every interactive element has an instant `:focus-visible` style.
   - Every animation has a `prefers-reduced-motion: reduce` fallback, and content is visible with scripting off.
   - Text contrast meets 4.5:1. Large text and UI parts meet 3:1.
   - No invented metric, testimonial, logo wall, or count.
   - No emoji used as an icon. No purple-to-blue gradient. No card inside a card.
   - Headline, one sentence, and the primary action are visible at 1280x800 without scrolling.
   - No horizontal scroll from 320px to 1920px. Button and nav labels never wrap in that range.
3. **Run Reflex next.** Defaults include prose measure 45 to 75ch, about 80 words per screen, and one sticky header. Accent stays under 5% of the viewport. Control heights run 44 to 52px on marketing pages and 32 to 40px in app UI. A real reason may waive one. Record the reason and name the check. Keep waivers at three or fewer.
4. **Report Finish checks without blocking.** Typographic details, quote style, and similar craft notes go in the report only.
5. **Report every check** as `passed`, `failed`, `not-applicable (reason)`, or `blocked (cause, attempts)`. The words come from `protocols/environment-readiness.md`.

## Contract

- Guarantees a Floor, Reflex, Finish pass over the change with a status word for each check and recorded waivers.
- Does NOT block on Finish checks, does NOT waive a Floor check, and does NOT pretend a browser check ran without a browser.

Deeper material: `references/tiers.md`, `references/static-checks.md`, `references/checklist.md`.
Pass/fail cases: `evals/`.
