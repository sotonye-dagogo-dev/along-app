# Layout Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on a number in an audit.

## Spacing rhythm

| Rule | Value |
| --- | --- |
| Group gap vs inner gap | At least 2x. 8px inside a group means 16px or more between groups. |
| Nesting step | 16px per indented level. |
| Adjacent bordered controls | 12px. Borderless glyph edges need 24px. |
| Section gap at 1440 | About 120px. 64px where the background color changes. |
| Dead band | A blank run over 160px with no content or transition is a finding. |

## Grid and flex

- Grid and flex children set `min-width: 0`.
- Image-bearing tracks use `minmax(0, 1fr)`.
- Display headings carry `overflow-wrap: break-word`.
- Never animate `width`, `height`, `top`, or `left`.

## Containers

- Container is capped and centered. At 1920, gutters grow; the measure and column counts do not.
- Cap sits between 1360px and 1520px. Gutters at 1920 are at least 120px.
- Only one `position: sticky; top: 0` element per page.
- Full-height sections use `100dvh`, not `100vh`.

## Section structure

- One idea per section. One section spans 1 to 2 screens at 1440x900.
- The hero owns the first screen alone. No neighbor heading peeks in.
- Content edges stay equal on both sides of the page.
- Multi-column layouts collapse to one column below 768px, unless the project says otherwise.
- More than three secondary actions means move them into a menu.

## Density

- About 80 words per 900px window at 1440. The hero holds a headline, one sentence, and actions.
- One fact repeated across four or more sections is a finding.

## Reporting

One line per finding: `file:line | severity | what breaks | exact value that fails`.
