# Synthesis Steps (skill reference)

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first use)
> - staleness-policy: Tier 4 reference. Re-verify against the current convention doc before a run.

## Step 1: Gather evidence

- Read the token file first. It is the authority on color, type, and spacing.
- Read the main stylesheet for values the token file does not cover.
- Look at screenshots at 1440 and at 375. Note what changes between them.
- If extending an existing `DESIGN.md`, read it fully and keep every section that still holds.

## Step 2: Classify

- Name the interface kind: app UI, marketing site, dashboard, docs, design system.
- Note light or dark, and whether both exist.
- Note the aesthetic in one phrase.

## Step 3: Draft by section

Classic format: write the sections in `design-references/TEMPLATE/DESIGN.md` order.

Stitch format: write the six numbered headings from `stitch-format.md`.

Rules that hold for both:

- Write what the interface does, not what the CSS class is called.
- One idea per paragraph. Short sentences.
- Every color gets a name, a value, and a role.
- Where two sources disagree (a token file says 16px, a screenshot shows 14px), trust the token file and note the discrepancy in one line.

## Step 4: Reconcile against design-system.md

- If the project has a `design-system.md`, the new file must not contradict it.
- Conflicts go to the stakeholder, not into the file.

## Step 5: Self-check

- Format tag matches the body.
- Section mapping table in the convention doc is satisfied.
- No em dashes. No invented tokens. No class names in the body.
- File runs `check_writing_standard` clean.

## Step 6: Hand off

State which format you wrote, which sections you could not fill (and why), and what a human should verify visually.
