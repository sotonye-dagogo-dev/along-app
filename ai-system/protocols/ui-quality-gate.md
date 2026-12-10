# UI Quality Gate Protocol

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify when the UI tooling or the design pack changes

> **Overview:** The always-present gate for interface work. It defines when the gate applies and which of two modes runs. It names the four status words each check reports, plus the static checks that stand in when no browser tool exists. The optional `design` pack adds depth. This protocol needs no pack.

---

## When the gate applies

The gate runs when the change set includes at least one UI file:

- Styles: `.css`, `.scss`, `.less`
- Markup: `.html`, `.htm`, `.svg`
- Components: `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`

`detect_environment` reports a `ui` flag for these paths. When the flag is false, the gate reports `not-applicable (no UI files changed)` and stops.

## Two modes

| Mode | When | What runs |
|------|------|-----------|
| **live** | A browser tool is registered in `tools/registry.md` and reachable in this session | Rendered checks: real contrast sampling, scroll width at breakpoints, fold position, focus order in the running page |
| **static** | No browser tool exists, or the live check cannot run | Source-based checks: contrast math from declared colors, token use, focus order in markup, reduced-motion presence, responsive rules |

Rules that hold in both modes:

- State the mode in the report header. Never claim a live check that did not run.
- A check you cannot perform is `blocked`, with the cause and what you tried. It is never `passed` by assumption.
- A static pass is honest but incomplete: pixel behavior still needs a live pass. Say so in the report.

## Status words

The four words come from `protocols/environment-readiness.md`. Every check reports exactly one:

| Word | Use when |
|------|----------|
| `passed` | You ran the check and it held. |
| `failed` | You ran the check and it broke. Give `file:line` and the exact value. |
| `not-applicable` | The check does not apply here. Give the reason in parentheses. |
| `blocked` | You could not run it. Give the cause and what you tried. |

## Static fallback checks

Run these when the gate applies and no browser tool exists. Thresholds come from the project's `design-system.md` first, then from `skills/packs/design/data/thresholds.json` when the pack is installed.

1. **Contrast math.** Read declared foreground and background colors. Compute relative luminance (`lin = srgb / 12.92` below 0.03928, else `((srgb + 0.055) / 1.055) ^ 2.4`, then `L = 0.2126 R + 0.7152 G + 0.0722 B`). Require 4.5:1 for text. Require 3:1 for large text (24px, or 18.67px bold) and for UI boundaries. Unknown or image background: `blocked`.
2. **Token use.** Grep the changed files for raw `#hex`, `rgb(`, `hsl(`, `oklch(` outside the token block. Grep for hardcoded `font-family` or spacing outside the scale. Grep for `transition: all`, `100vw`, and animations without a `prefers-reduced-motion` block. Every hit is `failed` with `file:line`.
3. **Focus order in markup.** List interactive elements in source order. Confirm each has a `:focus-visible` style. Confirm the style does not animate, DOM order matches reading order, and no positive `tabindex` exists.
4. **Reduced motion.** Confirm every `@keyframes` and transform transition has a `prefers-reduced-motion: reduce` fallback. Confirm content is visible with scripting off.
5. **Responsive rules.** Confirm no fixed widths or `100vw` in layout. Confirm `min-width: 0` on grid and flex children, `overflow-wrap: break-word` on long words, and one column below the mobile breakpoint. Prove nothing about pixel behavior. Note that a live pass still needs a browser.

## Reporting shape

```
UI gate · <live|static> · <scope>
<check name>   <passed|failed|not-applicable (reason)|blocked (cause, attempts)>
...
Verdict   ship | fix | blocked
```

A `failed` Floor-level check (token use, contrast on text, focus coverage, reduced motion) means verdict `fix`. Finish-level craft notes never block.

## Relationship to other files

- Criterion 9 of `protocols/quality-gate.md` links here for UI changes.
- `commands/verify-work.md` runs this protocol when the change set is UI.
- `commands/plan-feature.md` states which checks apply and which mode will run.
- The optional `skills/packs/design/` pack adds tier definitions, per-domain review values, and the data files this protocol reads. Absent the pack, this protocol still runs in full.
