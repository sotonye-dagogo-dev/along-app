# Extracting a Design from a Live Site (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. The permission rule is a standing constraint, not a version note.

## The permission rule (standing)

This workflow is allowed only in two cases:

1. **The site is the user's own.** The user owns the domain or the repository.
2. **The user has permission.** They say so, or the site's terms allow it.

It is never used to copy a competitor's site, to build a phishing page, or to impersonate a brand. Check the target's terms before you start. If the answer is unclear, stop and ask.

This rule appears in the skill body on purpose. It is not buried here.

## The workflow

**Observe.** Read computed styles instead of inferring them. Screenshot each viewport you care about and label it: viewport width, scroll position, and state (default, hover, open, error). Never compare a desktop screenshot to a mobile render.

**Build.** Reconstruct the design tokens first (color, type, spacing, radius), then layout, then components. Build from the token file outward so the result stays editable.

**Compare.** Put both sides at the same viewport and the same state. Fix in this order:

1. Geometry: widths, heights, alignment, spacing.
2. Missing layers: elements present on one side only.
3. Typography: family, size, weight, line-height, tracking.
4. Asset crop and placement.
5. Color and contrast.

**State the remainder.** When the pass ends, list what still differs. Never claim "pixel-perfect". A short honest list beats a confident lie.

## Output

A `DESIGN.md` in the chosen format, plus a diff list: what matched, what was approximated, what was left alone.
