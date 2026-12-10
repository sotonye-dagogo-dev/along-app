# Diagram Types (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before an audit.

## Architecture

- Boxes are services, layers, or stores. Verbs on arrows describe calls or events.
- Group by layer when the stack is known: client, edge, service, data.
- One diagram answers one question: "how do requests flow?" or "what owns this data?"
- External systems (third-party APIs, queues) sit at the edges, visually distinct.
- No box inside a box unless the inner box is a real deployable.

## ERD (entity relationship)

- Table first: one box per table, columns listed inside.
- Every column carries its SQL type.
- Mark `pk` (primary key) and `fk` (foreign key) roles explicitly.
- Relationship labels say cardinality: one-to-one, one-to-many, many-to-many.
- Domains group tables as grid blocks when the schema is large.
- Past 9 tables, split by domain.

## Sequence

- Participants as vertical lifelines, time flows downward.
- Messages are horizontal arrows with a verb label and an ordered number.
- Return messages are dashed. Async calls are marked.
- Activation bars show who is working, not who exists.
- Loops and alt-paths bracket on the side, labeled with the condition.

## PR explainer

- Before and after in one frame, or two frames side by side.
- Show the change in topology or flow, not every file touched.
- One accent color marks what changed. Everything else stays neutral.
- The caption states the user-visible effect in one sentence.
- Keep it under the budget: a PR diagram rarely needs more than 6 nodes.

## Shared rules for all four

- Static output only. No animation, no interactivity requirement.
- Every diagram ships with a one-sentence `desc` and a `title`.
- If the project has a brand palette, use it. Otherwise use the default palette and say so.
