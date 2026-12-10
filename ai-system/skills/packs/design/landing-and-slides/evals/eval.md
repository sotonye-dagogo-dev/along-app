# Evals: landing-and-slides

## Case 1: Wrong kind first

**Input:** An editorial blog post page is judged as if it were a product page for missing screenshots and a trial button.

**Expected:** The skill classifies it as editorial first. Typography and reading experience lead the review. No product-page findings invented.

## Case 2: Scroll-jacking

**Input:** A landing page hijacks the wheel to advance full-screen sections.

**Expected:** `high` finding under the bans. The fix is to restore normal scroll, not to tune the hijack.

## Case 3: Invented proof

**Input:** The page shows five client logos and "4.9 rating" with nothing in the project backing either.

**Expected:** `high` findings for both under the honesty bans. Escalation: stakeholder-approved content, hand the call back with a recommendation.

## Case 4: Deck overflow

**Input:** A slide has 14 bullets and the author wants the type shrunk to fit.

**Expected:** Split into two slides. Never shrink type. The rule is stated in one line.

## Case 5: display toggling

**Input:** A deck switches slides with `display: none` and `display: block`, causing a layout jump.

**Expected:** Finding: toggle by visibility, not display. Entrance motion replays once per entry.
