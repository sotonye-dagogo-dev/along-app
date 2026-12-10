---
name: diagram-authoring
trigger: an architecture, ERD, sequence, or PR explainer diagram needs to be drawn
---

# Diagram Authoring

> **Overview:** Draw diagrams that stay readable under a complexity budget, connect with clean orthogonal paths, and work for assistive tech. Four diagram types are covered: architecture, ERD, sequence, and PR explainer.

## When to Self-Invoke

- A plan or review needs a diagram of structure, data, or flow.
- A PR changes cross-module topology and words alone are not enough.
- An ERD or schema diagram is requested.

## How to Apply It

1. **Check the budget first.** Read `references/budget-and-connectors.md`. Max 9 nodes, 12 arrows, 2 accent elements, 2 callouts. Past 9 nodes, split into two diagrams.
2. **Check whether to draw at all.** A list, a table, or one sentence wins when it answers the question. Do not draw for the sake of it.
3. **Pick the type.** Rules per type live in `references/types.md`.
4. **Build to the contract.** `references/output-spec.md` covers the 4px grid, the accessible SVG contract, the default palette and type stack, and static-only output.
5. **Run the self-check.** Budget, connectors, labels, and accessibility before you hand it over. Never ship the default skin silently: either adapt the palette to the project or say you kept the default.

## Contract

- Guarantees a diagram inside the budget, with orthogonal connectors, labels of 14 characters or fewer, and an accessible SVG contract.
- Does NOT animate, does NOT route behind non-endpoint nodes, and does NOT pad a diagram to fill space.

Deeper material: `references/budget-and-connectors.md`, `references/types.md`, `references/output-spec.md`.
Pass/fail cases: `evals/`.
