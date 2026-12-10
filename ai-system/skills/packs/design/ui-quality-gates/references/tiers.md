# Tier Reference (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify before relying on a specific number in an audit.

## The four tiers

| Tier | Meaning | Ship rule |
| --- | --- | --- |
| Floor | A check no admired page breaks on purpose: correctness, access, honesty, and the hard bans. | Never ships with a failure. Not waivable. |
| Reflex | A default that a build may depart from for a recorded, page-specific reason. | Fix or waive. Past three waivers, the pattern is a house style and belongs in `design-system.md`. |
| Finish | Craft detail that is invisible at arm's length. | Reported and answered. Never blocking. |
| Ledger | Bookkeeping about repetition, such as the same phrase in four sections. | Noted only. Never counts toward the verdict. |

Report Floor failures and Reflex waivers as separate lines, so "0 Floor failures" stays a true statement.

## Waiver format

A waiver has three fields, written where the next reader will see them:

```
waive <check name> | <evidence that this is deliberate> | <page-specific reason>
```

Rules:

- One waiver per check. Name the exact check, not a group.
- The reason must be specific to this page and at least a few words long.
- The same reason text may not cover two different checks.
- A Floor check cannot be waived at all.

## Floor checks (condensed)

| Area | Check |
| --- | --- |
| Tokens | Colors and fonts only from the token block. |
| Motion | No `transition: all`. No animating layout properties. Reduced-motion fallback on every animation. |
| Focus | `:focus-visible` on every interactive element, instant, at 3:1 against its background. |
| Contrast | 4.5:1 text. 3:1 large text, icons, focus rings, field edges. |
| Honesty | No invented metrics, testimonials, logo walls, or counts. No fake form success without a request behind it. |
| Icons | No emoji as an icon. Decorative SVG is hidden from assistive tech. |
| Composition | No purple-to-blue gradient. No card inside a card. No hand-drawn browser window. |
| First screen | Headline, one sentence, and primary action visible at 1280x800. |
| Reflow | No horizontal scroll 320px to 1920px. Button and nav labels never wrap in that range. |
| Structure | Only one sticky `top: 0` element. Image grid tracks use `minmax(0, 1fr)`. |

## Reflex checks (condensed)

- Prose measure 45 to 75ch, ideal 65ch.
- About 80 words per 900px window at 1440.
- Container capped at 1360 to 1520px and centered, gutters at least 120px at 1920.
- Control height 44 to 52px on marketing pages, 32 to 40px in app UI.
- Accent color at most 5% of the viewport.
- Running text at least 12px, functional labels at least 11px.
- No tracked-caps or small-caps labels at 15px or below, and no letter-spacing past 0.03em on them.
- Section gaps about 120px at 1440, 64px where the background changes.
- Only one fact repeated across four or more sections is a finding.

## Finish checks (examples)

Straight quotes, real ellipsis characters, no `text-wrap: balance` on display headings, one filled primary button recipe, tabular numerals at display size, underline thickness and offset. Also at most three font weights in running use, no skipped heading level, `lang` and `<title>` present, no orphan word on the last line.

## Related

- Mode selection and status words: `protocols/ui-quality-gate.md`.
- Exact values by discipline: `skills/packs/design/interface-review/references/`.
- Numbers as data: `skills/packs/design/data/thresholds.json`.
