# DESIGN.md - [Reference Name]

> **Metadata**
>
> - source: [URL or origin doc]
> - pulled-date: [YYYY-MM-DD]
> - format: [classic | stitch] (default: classic)
> - last-verified-against-code: (n/a - reference doc)
> - staleness-policy: re-pull when the reference site visibly changes

> **Overview:** Extracted design language of a reference site, for agent comparison during design/visual review. This is an **input to be reconciled**, not the project's source of truth - promotion into `design-system.md` is a human decision.

---

## Formats

Two valid formats. The `format:` key in the metadata header declares which one the body uses. Never mix them in one body.

- **format: classic** (default) - the sections below: Palette, Typography, Spacing, Component Patterns, Promotion Candidates, Extraction Basis.
- **format: stitch** - six numbered headings for tools that read a structured design brief: Visual Theme and Atmosphere, Color Palette, Typography, UI Element Styling, Layout Principles, Design System Notes for Generation, plus an optional extras section. Colors are written as `descriptive name (#hex) for role`. Geometry is described in natural language, not class names. Rules: `skills/packs/design/design-md-synthesis/references/stitch-format.md`.

### Section mapping

| Classic section | Stitch section | Notes |
|---|---|---|
| (metadata header) | YAML frontmatter (`name`, `description`, `format: stitch`) | Stitch requires frontmatter; classic uses the blockquote header. |
| (overview line) | `## 1. Visual Theme and Atmosphere` | Stitch adds mood and reference aesthetic as prose. |
| `## Palette` | `## 2. Color Palette` | Classic uses a token table. Stitch uses `name (#hex) for role` lines grouped by role. |
| `## Typography` | `## 3. Typography` | Both list families and scale. Stitch adds pairing mood. |
| `## Component Patterns` | `## 4. UI Element Styling` | Stitch expands to shape, radius, border, shadow, and states per control. |
| `## Spacing` | `## 5. Layout Principles` | Classic records the scale. Stitch describes rhythm and breakpoints in natural language. |
| (none) | `## 6. Design System Notes for Generation` | Stitch-only: constraints a generation tool must honor. |
| (none) | `## 7. Extras` (optional) | Stitch-only: motion, imagery, iconography. Omit when empty. |
| `## Promotion Candidates (for a human)` | (folded into section 6) | Both keep promotion as a human decision. |
| `## Extraction Basis` | (metadata + section 6) | Stitch records the basis in frontmatter notes and section 6 constraints. |

---

## Palette

| Token | Value | Usage |
|-------|-------|-------|
| [token] | [#hex] | [where it is used on the reference] |

## Typography

| Style | Font | Size | Weight |
|-------|------|------|--------|
| [style] | [font] | [size] | [weight] |

## Spacing

[base unit + derived scale, as observed]

## Component Patterns

- [component]: [how it renders on the reference]

---

## Promotion Candidates (for a human)

- [token/pattern] → could become a `design-system.md` token because [reason]
- If none, state "None flagged."

## Extraction Basis

[rendered output via registered browsing tool / supplied markup] - label honestly.

---

## Format B body (stitch) - use only when `format: stitch`

```yaml
---
name: [reference or system name]
description: [one sentence on what this system is for]
format: stitch
source: [URL or origin doc]
pulled-date: [YYYY-MM-DD]
---
```

## 1. Visual Theme and Atmosphere

[Mood in a few sentences: what the interface feels like, the reference aesthetic, light or dark.]

## 2. Color Palette

- [descriptive name] ([#hex]) for [role]. Group by role: primary, background, surface, text, accent, semantic.

## 3. Typography

[Heading and body families, size scale, line-height, tracking, pairing mood.]

## 4. UI Element Styling

[Buttons, inputs, cards, badges, nav: shape, radius, border, shadow, hover and focus states.]

## 5. Layout Principles

[Spacing rhythm, grid, container width, breakpoints, section structure in natural language.]

## 6. Design System Notes for Generation

[Tokens and do-not-change values a generation tool must honor. Include the extraction basis and any promotion candidates.]

## 7. [Optional extras]

[Motion, imagery, iconography. Omit this heading when there is nothing to add.]