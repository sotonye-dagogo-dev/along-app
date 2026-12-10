# Accessibility Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify thresholds against the WCAG version the project targets.

## Names and labels

- Every input has a label bound with `for`/`id` or `aria-label`. A placeholder is not a label.
- Every image has `alt`. Decorative images get `alt=""` and are hidden from assistive tech.
- Buttons carry a text name. An icon-only button needs `aria-label`.
- Page has one `<h1>`, heading levels never skip, and `<title>` describes the page.
- Landmarks: one `main`, nav in `nav`, content grouped sensibly.

## Focus

- Every interactive element shows `:focus-visible`. Coverage includes links, buttons, inputs, tabs, and menu items.
- The ring is instant. It never fades in.
- Ring contrast is 3:1 against whatever it is drawn over.
- DOM order matches reading order. No positive `tabindex`.
- Focus is not stolen on load, and no focus trap exists outside an open modal.

## Targets

| Context | Value |
| --- | --- |
| Minimum pointer target | 24x24 CSS px (WCAG 2.5.8 AA) |
| Touch aim | 44x44 px with 8px between targets |
| Desktop aim | 40x40 px (heuristic, not a criterion) |

## Reflow and zoom

- No horizontal scrollbar and no clipped content at 320px width (WCAG 1.4.10).
- Text and controls survive 200% text-only zoom (WCAG 1.4.4).
- No fixed pixel widths on text containers. Use `minmax`, `%`, or `dvh`.

## Contrast

See `color.md` for the numbers. Summary: 4.5:1 text, 3:1 large text and UI parts.

## Escalation

Stop and ask when:

- The project targets a legal or regulated standard (medical, government, banking) and you are not sure the bar is met.
- A keyboard-only path exists in theory but you cannot trace it through a custom widget.
- An accessibility finding requires removing content a stakeholder approved.

The full escalation ladder lives in `escalation.md`.

## Reporting

One line per finding: `file:line | severity | what breaks | exact value that fails`.
