# Stitch Format (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. The heading set is a functional spec from an Apache-2.0 source (see `ATTRIBUTION.md`).

## Frontmatter

The file opens with YAML frontmatter. Required keys:

```yaml
---
name: <project or system name>
description: <one sentence on what this system is for>
format: stitch
---
```

`format: stitch` marks the body as this format. The classic format uses `format: classic` or omits the key.

## Heading set

The body uses numbered headings in this order:

| Heading | Content |
| --- | --- |
| `## 1. Visual Theme & Atmosphere` | The mood in a few sentences: what the interface feels like, the reference aesthetic, light or dark. |
| `## 2. Color Palette` | Every color as `descriptive name (#hex) for role`. Group by role: primary, background, surface, text, accent, semantic. |
| `## 3. Typography` | Heading and body families, size scale, line-height, tracking. Note the pairing mood. |
| `## 4. UI Element Styling` | Buttons, inputs, cards, badges, nav: shape, radius, border, shadow, hover and focus states. |
| `## 5. Layout Principles` | Spacing rhythm, grid, container width, breakpoints, section structure in natural language. |
| `## 6. Design System Notes for Stitch Generation` | Constraints a generation tool must honor: tokens, do-not-change values, component rules. |
| `## 7. <optional extras>` | Only when the project has real extras: motion, imagery, iconography. Omit otherwise. |

## Style rules for this format

- Colors: `electric blue (#2563EB) for primary actions`. Never a bare hex, never a class name.
- Geometry: "softly rounded corners with generous inner padding", not `rounded-lg p-6`.
- Each section is prose plus short lists. No tables of raw tokens; the token file holds those.
- Keep the whole file under about 120 lines. Depth lives in the token file.

## Quality checklist

- Every color named with hex and role.
- Near-duplicate colors merged, or the difference stated ("two greys: one for borders, one for muted text").
- No class names, framework names, or file paths in the body.
- No em dashes. Short sentences.

## Related

- Mapping to and from the classic format: `design-references/TEMPLATE/DESIGN.md`.
- Synthesis procedure: `synthesis-steps.md`.
