# Typography Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on a number in an audit.

## Scale and sizes

| Role | Value |
| --- | --- |
| Body floor | 16px, in rem |
| Inputs and menus | 14px |
| Captions | 13px |
| Running text floor | 12px. Functional labels 11px. Never below. |
| Mobile inputs | 16px. Smaller triggers zoom and breaks the layout. |
| Light weights (100 to 300) | Only at 28px and above. Below 18px, use 400 or above. |

## Line-height

| Role | Value |
| --- | --- |
| Display | 1.1 |
| Heading | 1.2 to 1.3 |
| Body | 1.5 to 1.6 |
| Any block of 3 lines or more | 1.4 or above |
| Uppercase display heading that can wrap | 1.0 or above, target 1.02 to 1.08 |

Always unitless values.

## Tracking

| Context | Value |
| --- | --- |
| Headings 24px and above | -0.01em to -0.02em. Always em, never px. |
| Uppercase labels 14px and below | 0.05em |
| Body | 0 |
| Uppercase or small-caps at 15px or below past 0.03em | Fails. Exceptions: wordmarks, controls on an uppercase display head at 0.04em. |

## Measure

- Reading lines run 60 to 75 characters. 65 is the ideal center.
- Prose `max-width` sits between 45ch and 75ch, ideal 65ch. Lede and caption lines may drop to 28ch.

## Families and weights

- At most 3 font families in running use. At most 3 weights in running use.
- One italic word inside a roman heading is a finding.

## Numeric text

- Timers, counters, prices, and axis labels use `tabular-nums` so digits do not shift.
- Display-size numbers use tabular figures where alignment matters.

## Structure

- Heading levels never skip.
- `lang` is set on the document. `<title>` and a meta description exist.

## Reporting

One line per finding: `file:line | severity | role | exact value that fails`.
