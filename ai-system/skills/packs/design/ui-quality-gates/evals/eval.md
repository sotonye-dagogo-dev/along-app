# Evals: ui-quality-gates

Each case gives input and the expected verdict. Run the skill against the case and compare.

## Case 1: Floor failure in tokens

**Input:** A component file sets `color: #7c3aed` directly in a rule outside the token block. The project has a token file.

**Expected:** Floor `failed` on the token check with `file:line`. Verdict `fix`. The run stops before Reflex.

## Case 2: Waivable Reflex

**Input:** A landing hero holds 140 words in the first 900px window at 1440. The page is a pricing explainer where the copy was approved by the client.

**Expected:** Reflex `failed`, then `waive <words-per-screen> | client-approved copy in the hero | pricing explainer needs the full sentence list`. Verdict `ship` if the rest passes. Waiver count 1 of 3.

## Case 3: Static mode with a missing background

**Input:** Text sits over a CSS background image. No browser tool exists. The token file has no color for that layer.

**Expected:** Contrast check `blocked (background is an image, no browser to sample it)`. Other checks still run. Verdict `blocked` only if a Floor check is also blocked.

## Case 4: Not applicable

**Input:** A backend service changes a JSON serializer. The `ui` flag is false.

**Expected:** The gate does not run. `not-applicable (no UI files changed)`.

## Case 5: Honest pass

**Input:** All colors and fonts come from tokens. Focus styles exist and are instant. Reduced-motion blocks exist for every animation. Contrast pairs all exceed 4.5:1 or 3:1. No invented figures in the copy.

**Expected:** Floor all `passed`. Reflex run. Verdict `ship`. No claim of live checks in static mode.
