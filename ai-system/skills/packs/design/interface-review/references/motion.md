# Motion Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on a number in an audit.

## Durations

| Element | Enter | Exit |
| --- | --- | --- |
| High-frequency feedback (keystroke, row hover, tab content) | 150ms or less, opacity or background only | same |
| Tooltip, small popover | 150ms | shorter than enter |
| Dropdown, menu | 250ms | 150ms |
| Modal, drawer, side panel | 350 to 450ms | shorter than enter |

Page transitions run 200 to 600ms. Loading skeletons pulse in an 800 to 1600ms loop.

## Easing

- Enter, exit, and state changes use ease-out. Loops use linear. Physical objects may use a spring.
- CSS stand-in for a spring at the same duration: `cubic-bezier(0.2, 0, 0, 1)`.
- Spring bounce stays 0. Color and opacity never spring.

## Scale and distance

| Effect | Value |
| --- | --- |
| Press feedback | Scale 0.96 over 150ms ease-out. Disabled controls never scale. |
| Modal or panel enter scale | 0.98 to 0.99. Tooltip and dropdown enter at 0.96 to 0.97. |
| Text swap distance | 4px |
| Page transition distance | 8px |
| Dropdown and tooltip distance | 8 to 32px |
| Stagger | 100ms apart, 300ms ease-out, 4px blur and 12px rise. Exit 150ms with a fixed offset. |
| Linked card hover | 2px lift. Photo zoom 1.02 to 1.03. |

## Reduced motion

- Every `@keyframes` block and every transform transition has a `prefers-reduced-motion: reduce` fallback.
- Reduced motion means no motion at all for decorative movement. Information carried by motion must survive as text or position.
- Never `transition: all`. Never animate `width`, `height`, `top`, or `left`.
- The focus ring never fades in.

## Control and autoplay

- Anything moving past 5 seconds shows a visible pause control.
- Auto-rotating content pauses on hover and on focus.
- Autoplay video is muted. The LCP element is not `loading="lazy"`.

## Bans

- Scroll-jacking. Parallax on text. Scroll-fade cards as the only reveal.
- Motion direction reversing mid-sequence. One shared style preamble across a set of scenes.
- Carousels for primary content. Tilt on hover.

## Reporting

One line per finding: `file:line | severity | effect | exact duration or value that fails`.
