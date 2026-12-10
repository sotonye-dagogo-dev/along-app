# Budget and Connectors (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before an audit.

## Complexity budget

| Element | Max |
| --- | --- |
| Nodes | 9 |
| Arrows | 12 |
| Accent elements | 2 |
| Callouts | 2 |

Past 9 nodes the drawing is two diagrams. Cut or group first; enlarge the canvas last.

## When not to draw

- The answer fits in a list, a table, or one sentence.
- The diagram would show one node and one arrow.
- The audience asked for text and you would rather draw.

## Connector rules

1. **Orthogonal paths with rounded elbows.** Diagonal lines are a finding.
2. **Arrow labels of 14 characters or fewer**, on an opaque mask so the line does not run through the text.
3. **No stacked strokes closer than 12px.** Parallel lines need air.
4. **Fan attach points are spaced.** Several arrows leaving one node attach at different points, not stacked on the same edge.
5. **No routing behind a non-endpoint node.** Lines pass behind nothing that is not an endpoint.
6. **The mask draws before the node it clears.** z-order: connector, mask, node.

## Geometry

- Structural geometry sits on a 4px grid.
- Corner radius is consistent within a diagram (8px for nodes is the default).
- Node sizes group by role: same role, same box.

## Labels

- Sentence case, no all-caps walls.
- A label says the relationship or the payload, not "arrow".
- Numbers and versions stay verbatim.

## Self-check

- Count nodes, arrows, accents, callouts. Over budget: split.
- Every connector follows the six rules.
- Labels readable at a glance, no overlap, no line-through-text.
- Palette adapted to the project, or the default skin declared out loud.
