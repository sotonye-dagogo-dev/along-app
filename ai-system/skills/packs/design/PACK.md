# Stack Pack: `design`

- **Covers:** UI quality tiers (Floor and Reflex), interface review with exact values, DESIGN.md synthesis in two formats, diagram authoring, and landing and slide judgment. Also a small set of provenance-tagged design data.
- **When to install:** Any project that builds or reviews UI: web apps, marketing sites, dashboards, design systems, docs with custom styling.
- **Included skills:**
  - `ui-quality-gates/SKILL.md` - tiered quality gates for UI, with a static fallback when no browser exists
  - `interface-review/SKILL.md` - accessibility, layout, writing, typography, color and motion review with exact values
  - `design-md-synthesis/SKILL.md` - write a `DESIGN.md` in the classic or Stitch-compatible format
  - `diagram-authoring/SKILL.md` - architecture, ERD, sequence and PR explainer diagrams
  - `landing-and-slides/SKILL.md` - landing page and slide deck judgment (optional, low priority)

**Also in this pack:**

- `data/` - small JSON data files (thresholds, motion, typography, layout, charts, palettes) plus `topics.json`. Each record carries provenance back to `tools/integrations/design-sources.md`. The MCP tools `get_design_guidance` and `search_design_data` read these files.
- `ATTRIBUTION.md` - every source repo, pinned SHA, license, copyright line, what we took, what we skipped, and the changed notes required by Apache-2.0.

**Works without a pack:** `protocols/ui-quality-gate.md` in the core kit runs the same four status words and the same static checks. This pack adds depth, not permission. With no pack installed, the core kit behaves exactly as before and both design MCP tools answer `available: false`.
