# Color Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify thresholds against the WCAG version the project targets.

## Contrast thresholds

| Pair | Minimum |
| --- | --- |
| Body and small text | 4.5:1 (AA), 7:1 (AAA) |
| Large text: 24px, or 18.67px bold | 3:1 (AA), 4.5:1 (AAA) |
| UI component boundaries, icons, graphics | 3:1. Disabled controls and logos are exempt. |
| Focus ring | 3:1 against what it is drawn over |
| Button label vs its fill | Within 5% lightness and 0.05 chroma of the fill fails |

APCA alternatives: body Lc 75 (90 preferred for long reading), non-body Lc 60, large text and fine-detail icons Lc 45, solid icons and UI shapes Lc 30.

## Computation

1. Convert each channel to `srgb = c / 255`.
2. Linearize: `lin = srgb / 12.92` when `srgb <= 0.03928`, else `lin = ((srgb + 0.055) / 1.055) ^ 2.4`.
3. `L = 0.2126 R + 0.7152 G + 0.0722 B`.
4. Ratio = `(L_lighter + 0.05) / (L_darker + 0.05)`.

If the real background is an image or gradient, mark the check `blocked`. Never guess.

## One color, one meaning

- Hue changes by at least 15 degrees before a color means something different. Adjacent hues that shift less read as the same meaning.
- A color never carries meaning alone. Pair it with text, an icon shape, or position.
- Semantic colors (success, warning, danger, info) keep one meaning across the product.

## Raw values

- Every color comes from a token. No literal color outside the token block.
- No `#000` or `#fff` outside the token block. Tint toward the anchor hue, chroma at least 0.005.
- No purple-to-blue, purple-to-pink, or cyan-on-dark gradient.

## Share and ramps

- Accent color stays at most 5% of any viewport. Past 8% in rendered view is a failure. Atmospheric backgrounds count at 30%.
- A ramp ships with at least light and dark stops for every semantic color.

## Fix order

1. Check the pair at the correct size class.
2. Adjust the foreground first, then the background.
3. If the brand color cannot reach 4.5:1, define a dedicated ink token for text on that fill. Do not lower the threshold.

## Reporting

One line per finding: `file:line | severity | foreground on background | computed ratio | required ratio`.
