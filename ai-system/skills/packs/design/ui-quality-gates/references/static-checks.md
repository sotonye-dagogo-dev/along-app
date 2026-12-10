# Static Checks (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify a threshold before an audit.

Use these when no browser tool exists. Each check reads source files and returns one status word. A check you cannot perform is `blocked`, with the cause and what you tried. It is never `passed` by assumption.

## 1. Contrast math

1. Read the declared foreground and background colors from the token file or the component.
2. Convert each to relative luminance: `srgb = c / 255`, then `lin = srgb / 12.92` below 0.03928, else `lin = ((srgb + 0.055) / 1.055) ^ 2.4`. Then `L = 0.2126 R + 0.7152 G + 0.0722 B`.
3. Compute `(L_lighter + 0.05) / (L_darker + 0.05)`.
4. Compare: text 4.5:1, large text (24px, or 18.67px bold) 3:1, UI boundaries and focus rings 3:1.
5. If the real background is an image or a gradient, mark `blocked` and say which element.

Report the two colors and the ratio for every pair you checked.

## 2. Token use

1. Grep the changed files for raw color literals: `#hex`, `rgb(`, `hsl(`, `oklch(`.
2. Raw values inside the token definition block are fine. Anywhere else is a finding.
3. Grep for hardcoded `font-family`, `font-size`, `letter-spacing`, and spacing values outside tokens or the spacing scale.
4. Grep for `transition: all`, `100vw`, and `animation` without a matching `prefers-reduced-motion` block.

Report each hit as `file:line`.

## 3. Focus order in markup

1. List every interactive element in source order: `a`, `button`, `input`, `select`, `textarea`, `[tabindex]`, `[role]` widgets.
2. Confirm each has a visible focus style: `:focus-visible` in the stylesheet, or a framework focus class applied on focus.
3. Confirm the focus style does not animate (no `transition` or `animation` on the focus rule).
4. Confirm the DOM order matches the reading order. A positive `tabindex` is a finding.
5. Confirm nothing steals focus on load and nothing traps focus outside a modal that is open.

## 4. Reduced motion

1. Find every `@keyframes` block and every `transition` or `animation` rule.
2. Confirm a `@media (prefers-reduced-motion: reduce)` rule disables or shortens each one.
3. Confirm content is visible without scripting: no element that only appears after JavaScript runs, unless it is hidden under a `.js` class or uses `@starting-style`.
4. Confirm no motion is the only carrier of meaning (color or position alone never states state).

## 5. Responsive rules

1. Check for fixed widths and `100vw` in layout. Replace with `minmax`, `%`, or `dvh`.
2. Check that grid and flex children set `min-width: 0`.
3. Check that images and media sit in tracks that can shrink.
4. Check that long words have `overflow-wrap: break-word`.
5. Check breakpoints against `design-system.md`. Below the mobile breakpoint, confirm one column and no horizontal scroll.

You cannot prove pixel behavior from markup alone. Mark these `passed` only for the rules above, and note that a live pass still needs a browser.

## 6. Content and honesty

1. Search the copy for invented figures, testimonials, and client logos the project does not have.
2. Search for placeholder names. Search for buzzwords (seamless, robust, empower, supercharge, elevate, unlock, next-generation, world-class). Search for stock second actions (Learn more, Get started, Book a demo) used as the only action.
3. Confirm a form success message is backed by a real request.

## Reporting

For each of the six areas give `passed`, `failed`, `not-applicable (reason)`, or `blocked (cause, attempts)`, with `file:line` for every failure. The exact thresholds live in `skills/packs/design/data/thresholds.json`.
