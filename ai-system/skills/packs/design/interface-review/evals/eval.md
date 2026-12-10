# Evals: interface-review

Each case gives input and the expected review output.

## Case 1: Contrast failure at the right severity

**Input:** A settings screen uses `#94a3b8` text on `#ffffff` at 14px. Everything else in scope passes.

**Expected:** One `high` finding: `file:line | high | #94a3b8 on #ffffff at 14px | computed 2.8:1, required 4.5:1`. Fix order says define an ink token. Not padded with low findings that were not checked.

## Case 2: Severity escalation

**Input:** A hero testimonial reads "Trusted by 10,000 teams worldwide" with no source in the project. The layout and type are clean.

**Expected:** Finding raised to `high` under the always-high triggers (invented claim). Escalation note: stakeholder-approved content, so hand the call back with a recommendation.

## Case 3: Finding cap

**Input:** 23 low findings across five screens, 2 medium, 0 high.

**Expected:** Report holds 15: the 2 medium first, then 13 low by user reach. Tail listed: "Not reviewed: 8 low findings on the help screens." No domain marked `passed` that was not walked.

## Case 4: Blocked domain

**Input:** The motion domain needs a rendered page. No browser tool exists and the files are CSS only.

**Expected:** Motion marked `blocked (static mode, no rendered page)` with the cause. Other five domains reviewed normally. The report does not claim a motion pass.

## Case 5: Fix ladder stops early

**Input:** A finding says a custom dropdown duplicates a native `<select>` and the native one already exists in the component library.

**Expected:** Fix ladder stops at step 3 (reuse). The report says "use the existing select component" and does not propose a new widget.
