# Landing Page Judgment (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify budgets against the project's own kind before an audit.

## Step 1: classify the page kind

Name one kind before anything else:

| Kind | Character |
| --- | --- |
| Product | One product, one action, screenshots that show the real thing. |
| Service | Process and proof, booking or quote as the action. |
| Portfolio | Work first, words second. |
| Editorial | Reading experience, typography leads. |
| Event | Date, place, agenda, register. |
| Store | Product grid, price, cart. |

Apply that kind's budget: image share, section count, and what the first screen must show. A wrong kind makes every later number wrong.

## Step 2: structure

- One idea per section. One section spans 1 to 2 screens at 1440x900.
- The hero owns the first screen alone. No neighbor heading peeks in.
- Headline, one sentence, and the primary action are visible at 1280x800 without scrolling.
- Content edges stay equal on both sides.
- About 80 words per 900px window at 1440.

## Step 3: interaction values

| Effect | Value |
| --- | --- |
| Linked card hover | 2px lift |
| Photo hover | zoom 1.02 to 1.03 |
| Button press | scale 0.96 over 150ms ease-out |
| Scroll reveal | 300 to 600ms, subtle to standard |

One signature moment per page. A page with three signature moments has none.

## Step 4: bans

- Scroll-fade cards as the only reveal.
- Parallax on text.
- Scroll-jacking. The wheel always scrolls the page.
- Violet in the page's own design unless the brand says violet.
- Invented reviews, figures, client logos, or counts.
- Hand-drawn browser or OS window frames as decoration.
- Stock second actions as the only action (Learn more, Get started, Book a demo).
- Address or contact data that is not real and public.

## Motion continuity (applies to any scene set)

- A transition never reverses direction mid-sequence.
- One shared style preamble across a set of scenes.
- Reduced motion means no motion at all for decorative movement.
- 5 to 7 scenes is a budget. One idea per scene.

## Reporting

One line per finding: `file:line | severity | what breaks | exact value or string`.
