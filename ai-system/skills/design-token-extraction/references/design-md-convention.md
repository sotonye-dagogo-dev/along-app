# DESIGN.md Convention (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference - re-verify before relying on anything in a specific audit

The `DESIGN.md` convention (adopted from a curated `DESIGN.md` collection - see `tools/registry.md` for the source) is:

- One plain-markdown doc per reference site, indexed by source and date pulled.
- Sibling to the project's own docs, never merged into `design-system.md`.
- Contains: palette with usage, type scale, spacing, component patterns, and the one-line verdict of which tokens are worth promoting.

## Two valid formats

Since v4.2.0 a `DESIGN.md` may use one of two formats. The `format:` key in the metadata header declares which. Either is valid; never mix them in one body.

- **classic** (default): the sections above, in the template's order.
- **stitch**: YAML frontmatter (`name`, `description`, `format: stitch`) followed by six numbered headings: Visual Theme and Atmosphere, Color Palette, Typography, UI Element Styling, Layout Principles, Design System Notes for Generation, plus an optional extras section. Colors are written as `descriptive name (#hex) for role`. Geometry is described in natural language.

## Section mapping

| Classic section | Stitch section | Notes |
|---|---|---|
| metadata header | YAML frontmatter | Stitch requires frontmatter. |
| overview line | `## 1. Visual Theme and Atmosphere` | Stitch adds mood as prose. |
| `## Palette` | `## 2. Color Palette` | Table vs `name (#hex) for role` lines. |
| `## Typography` | `## 3. Typography` | Stitch adds pairing mood. |
| `## Component Patterns` | `## 4. UI Element Styling` | Stitch adds states per control. |
| `## Spacing` | `## 5. Layout Principles` | Scale vs natural-language rhythm. |
| (none) | `## 6. Design System Notes for Generation` | Stitch-only. |
| (none) | `## 7. Extras` (optional) | Stitch-only, omit when empty. |
| `## Promotion Candidates (for a human)` | folded into section 6 | Promotion stays a human decision. |
| `## Extraction Basis` | metadata plus section 6 | Basis recorded either way. |

Both formats keep the same contract: Tier 4 reference, no promotion into `design-system.md` without a human, honest extraction basis.

See `design-references/README.md` for the folder contract, `design-references/TEMPLATE/DESIGN.md` for the blank shape of both formats, and `skills/packs/design/design-md-synthesis/references/stitch-format.md` for the stitch rules (requires the `design` pack).