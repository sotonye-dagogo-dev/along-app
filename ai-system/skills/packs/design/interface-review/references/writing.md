# Writing Review (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify against `standards/writing-standard.md` for prose.

## Labels and controls

- Labels are sentence case and say what happens, not what the field is named internally.
- Buttons use verb phrases. "Save" beats "Submit". "Send message" beats "OK".
- Disabled controls explain why in nearby text. The `disabled` attribute alone is not a message.
- Errors say what went wrong and how to fix it, next to the field, in plain words.

## Empty states

- Every list, table, and search result has an empty state with a next action.
- An empty chart shows a message, not an axis with zero-height marks.
- Loading states keep layout height so the page does not jump.

## Banned copy

- Buzzwords: seamless, robust, empower, supercharge, elevate, effortless, unlock, unleash, next-generation, world-class, best-in-class, industry-leading, mission-critical, future-proof.
- Stock second actions used as the only action: Learn more, Get started, Book a demo.
- Placeholder names in demos that will ship.
- Invented metrics, testimonials, logo walls, and counts. The project does not have them, so the page does not show them.
- A form success message with no request behind it.

## Honesty

- Numbers on the page come from the project's own data. If a figure is illustrative, mark it as such.
- Contact details are real and public. Never invent an address or phone number.
- Claims a user can check must be checkable. "Trusted by 10,000 teams" needs the source.

## Punctuation and style

- No em dashes in interface copy or documentation (see `standards/writing-standard.md`).
- No middle-dot meta strings (`A · B · C`), no arrows glued to link text, no decorative status dots that carry no state.
- No emoji as an icon. Icons are icons.

## Reporting

One line per finding: `file:line | severity | the exact string | why it fails`.
