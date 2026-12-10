# Evals: diagram-authoring

## Case 1: Over budget

**Input:** An architecture request covers 14 services and 19 calls.

**Expected:** Split by layer into two diagrams, each inside 9 nodes and 12 arrows. The handoff says why the split happened. No 14-node drawing.

## Case 2: List beats drawing

**Input:** The question is "what files changed in this PR?"

**Expected:** No diagram. A list answers it. The skill says so in one line.

## Case 3: Connector violations

**Input:** A draft uses diagonal lines, three arrows stacked 4px apart, and a label running through a line with no mask.

**Expected:** All three are findings: diagonal becomes orthogonal with rounded elbows, stacked arrows spaced to 12px or more, label on an opaque mask drawn before the node it clears.

## Case 4: Accessible output

**Input:** An SVG ships with no `role`, no `title`, and labels converted to outlined paths.

**Expected:** Contract fails. Fix: `role="img"`, `aria-labelledby`, `<title>` first, `<desc>` one sentence, real `<text>` elements.

## Case 5: Silent default skin

**Input:** The project has a brand palette. The diagram uses the generic neutral-plus-blue default with no note.

**Expected:** Finding. Either map the palette to the project's or state out loud that the default skin was kept.
