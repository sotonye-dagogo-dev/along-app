# Output Spec (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before an audit.

## Format

- SVG is the default: scalable, diffable, and inspectable.
- PNG only when the consumer demands a raster.
- One file per diagram. No sprite sheets.
- Static only. No animation profile, no hover dependency.

## Geometry grid

- All coordinates and sizes are multiples of 4px.
- Node radius: 8px by default, consistent within the diagram.
- Padding inside nodes: 12px minimum.
- Text is vertically centered in its node.

## Accessible SVG contract

```xml
<svg role="img" aria-labelledby="title desc">
  <title id="title">One sentence naming the diagram</title>
  <desc id="desc">One sentence summarizing what it shows</desc>
  ...
</svg>
```

- `<title>` is the first child.
- `<desc>` is one sentence, not a paragraph.
- Decorative shapes are `aria-hidden="true"`.
- Text in the SVG stays real `<text>`, never outlined paths, so it is selectable and translatable.

## Default palette and type stack

- Neutral grays for structure: background, border, node fill, text.
- One accent for emphasis, used on at most 2 elements (see the budget).
- Semantic colors only when the diagram carries state (success, error).
- Type: a system sans-serif stack. Node labels 14px, arrow labels 12px, title 16px.
- Contrast: text meets 4.5:1 against its fill. Lines and borders meet 3:1.

## Palette adaptation

- When the project has a palette, map: node fill to surface, border to border, text to foreground, accent to the project's accent.
- When it does not, keep the default skin and state that you did. Never ship the default silently on a branded surface.

## Self-check before handoff

1. Budget counts inside limits.
2. Grid: every coordinate a multiple of 4.
3. `role`, `title`, `desc` present; decorative parts hidden.
4. Text real, contrast met.
5. Palette: adapted or declared.
6. Static: opens without JavaScript.
