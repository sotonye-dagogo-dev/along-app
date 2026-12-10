# Slide Deck Rules (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on a number in an audit.

## Stage

- One fixed 1920x1080 stage per slide.
- The stage scales to fit the viewport. It never reflows.
- Slides are siblings in the DOM, all sized to the stage.

## Toggling

- Slides toggle by visibility (opacity, visibility class), never by `display`.
- `display` toggling causes layout jumps and breaks transitions.
- Keyboard and click navigation move one slide at a time.
- The current slide index is visible in the corner or the progress indicator.

## Overflow

- Overflow means more slides, not smaller type.
- Never shrink text below the deck's minimum to force content onto a slide.
- Split a dense slide into two before cutting type.

## Density budgets

| Situation | Budget |
| --- | --- |
| Speaker leads the room | 1 to 3 bullets per slide |
| Audience reads first, speaker follows | 4 to 8 bullets per slide |
| Title slide | Title only, plus a subtitle line |

A slide with a paragraph is a document, not a slide.

## Type and palette

- Anti-generic: avoid the default heading-plus-lorem look. Pick a pairing that matches the talk's subject.
- One accent color for emphasis. Everything else neutral.
- Body text on the slide meets 4.5:1 contrast. Large projected text meets 3:1.
- Never two competing accents on one slide.

## Entrance motion

| Effect | Value |
| --- | --- |
| Slide entrance | 0.6s ease-out-expo: fade plus 30px rise |
| Blur-in variant | 0.8s |
| Per-child stagger | 0.1s to 0.4s transition delay |
| Professional feel | subtle, 200 to 300ms transitions |
| Cinematic feel | 1 to 1.5s fades, used sparingly |

Entrance motion plays once per slide, on entry. Nothing loops while the speaker talks.

## Preview authenticity

- Preview or thumbnail cards never show workflow labels (Draft, WIP, Untitled).
- Thumbnails render the actual slide content, not a placeholder.

## Reporting

One line per finding: `file:line | severity | what breaks | exact value`.
