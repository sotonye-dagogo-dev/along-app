---
name: landing-and-slides
trigger: a landing page or a slide deck needs judgment before it ships
---

# Landing and Slides

> **Overview:** Judgment rules for two surfaces: marketing landing pages and HTML slide decks. Landing pages get a page-kind budget and honesty bans. Decks get a fixed stage, overflow rules, and density budgets.

## When to Self-Invoke

- A landing page is about to be declared complete.
- A deck is generated or edited for a talk, demo, or review.
- `landing-and-slides` content is requested through `get_design_guidance` topics `landing` or `slides`.

## How to Apply It

1. **Classify first.** Read `references/landing.md` for the six page kinds. Apply the kind's budget before judging craft. One wrong kind means every later number is wrong.
2. **Landing checks:** one section per screen, one signature moment, hover values, motion continuity, and the honesty bans.
3. **Deck checks:** read `references/slides.md`. Fixed stage, visibility toggling, overflow to more slides, density budget, preview authenticity.
4. **Report** findings with `file:line` and severity, capped at 15 like any review.

## Contract

- Guarantees a kind-first verdict with budgets, bans, and exact hover and entrance values.
- Does NOT invent a page kind the project did not ask for. Does NOT recommend scroll-jacking or parallax text. Does NOT accept invented figures or reviews.

Deeper material: `references/landing.md`, `references/slides.md`.
Pass/fail cases: `evals/`.
