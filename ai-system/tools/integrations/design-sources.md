# Design Sources Index

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first audit)
> - staleness-policy: re-pin a source only through this file; re-run `commands/audit-sources.md` when a source publishes a breaking rewrite

> **Overview:** The ten third-party design repositories behind the `design` pack. Each is pinned to a commit SHA and a license we read ourselves. One section per source: what we took, what we left, and the install command for the full source. The machine-readable copy is `design-sources.json`. That file is the provenance map `search_design_data` resolves against.

---

## How to read this file

- **Pinned SHA** is the shallow-clone HEAD reviewed during the v4.2.0 integration. Treat it as the version we distilled.
- **We use** is rewritten in our own words inside `skills/packs/design/`. Nothing here is quoted back into `protocols/`, `commands/`, `agents/`, or `standards/`.
- **Install** is for the source itself, not for this framework. The pack needs no install. It ships inside `ai-system/skills/packs/design/`.
- Provenance for every kept data record lives in `skills/packs/design/data/*.json` and resolves back to this file.

---

## 1. hallmark (high)

- **Repo:** https://github.com/Nutlope/hallmark
- **Pinned SHA:** `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`
- **License:** MIT, `Copyright (c) 2026 Hallmark contributors`
- **We use:** the four-tier gate model. Floor never ships, Reflex is waivable up to three times with a recorded reason, Finish reports without blocking, and Ledger notes repetition. We also take the audit mode (report only, changes no files) against the redesign mode (rebuild that keeps content, wiring, files, and brand). The static-first check order carries over, with render checks only when a browser exists. Numeric thresholds live in `ui-quality-gates/references/`.
- **We skip:** the `sloplint.mjs` linter, the gate numbering scheme, brand stamps and `.hallmark/` bookkeeping files, judged step-7 reviews, genre profiles.
- **Install:** `npx skills add nutlope/hallmark -g` (or as a plugin: `/plugin marketplace add nutlope/hallmark`, then `/plugin install hallmark@hallmark`).

## 2. ui-ux-pro-max-skill (high)

- **Repo:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- **Pinned SHA:** `9ea32acb021f2a8cc1389cc941f9219c75d16e8e`
- **License:** MIT, `Copyright (c) 2024 Next Level Builder`
- **We use:** the query discipline. One dominant intent, 2 to 5 terms, retry once, label a fallback, never present zero results as data. We also take the priority order: accessibility first, 44x44px touch target with 8px spacing, CLS under 0.1, 16px base text at line-height 1.5. Small numeric subsets of its CSVs moved into `skills/packs/design/data/`: motion durations, chart selection and volume thresholds, ten palette recipes, a font-pair shortlist.
- **We skip:** the 3.17MB data directory (40 CSV files), the 1,934-row font list, 105 icons, 23 stack files, `search.py`, and its design-system persistence mode.
- **Install:** `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`, then `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`; or `gh skill install nextlevelbuilder/ui-ux-pro-max-skill .claude/skills/ui-ux-pro-max`.

## 3. jakubkrehel/skills (high)

- **Repo:** https://github.com/jakubkrehel/skills
- **Pinned SHA:** `185cb53a3035d48212cb9b553770400c89e249f3`
- **License:** MIT, `Copyright (c) 2026 Jakub Krehel`
- **We use:** exact values for `interface-review`. Motion durations by size, spring with bounce 0, press scale 0.96 over 150ms, line-heights, letter-spacing, and size floors. Also measure 60 to 75 characters, WCAG and APCA contrast thresholds, and the 15-degree hue rule. Plus layout gaps, target sizes, focus ring 3:1, 320px reflow, and 200% zoom. Its review mechanics carry over too: domain order, severity ladder, 15-finding cap, escalation triggers, fix ladder.
- **We skip:** the 17 skills as files, their lint scripts, and agent manifests.
- **Install:** `npx skills add jakubkrehel/skills`.

## 4. stitch-skills (high)

- **Repo:** https://github.com/google-labs-code/stitch-skills
- **Pinned SHA:** `7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a`
- **License:** Apache License 2.0. No NOTICE file exists upstream. Per-file headers read `Copyright 2026 Google LLC`.
- **We use:** the DESIGN.md synthesis format only. Section headings 1 to 6 with an optional 7. Colors are written as "descriptive name (#hex) for functional role". Geometry is described in natural language instead of class names. The quality checklist carries over: every color named with hex and role, near-duplicate colors merged. We also keep the habit of injecting a design-system block into later prompts.
- **We skip:** the Stitch MCP server, every script, the upload and screen-generation skills, project IDs. This is a format adoption, not an integration.
- **Install:** `npx skills add google-labs-code/stitch-skills --skill '*'` (or without quotes to pick skills one by one).

## 5. taste-skill (medium)

- **Repo:** https://github.com/Leonxlnx/taste-skill
- **Pinned SHA:** `952435f63acece7d2fcb4b4d3c1786c1c43603e0`
- **License:** MIT, `Copyright (c) 2026 Leonxlnx`
- **We use:** landing-page judgment in `landing-and-slides/references/landing.md`. Classify the page kind first and apply that kind's budget. One section per screen. Hover values: card lift 2px, photo zoom 1.02 to 1.03. One signature moment per page. The bans carry over: scroll-fade cards, parallax text, scroll-jacking, violet in the page's own design, invented reviews and figures, hand-drawn logos, non-public address data.
- **We skip:** the palette and hero dealer scripts, `gate.mjs`, `starter.html`, kit files, and its "match a named site" framing.
- **Install:** `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`.

## 6. diagram-design (medium)

- **Repo:** https://github.com/cathrynlavery/diagram-design
- **Pinned SHA:** `28471cd234817497e551aac4bbbdd4120ea800ef`
- **License:** MIT, `Copyright (c) 2025 Cathryn Lavery`
- **We use:** the complexity budget (9 nodes, 12 arrows, 2 accent elements, 2 callouts). The six connector rules carry over, plus the 4px geometry grid and the accessible SVG contract. We keep type rules for architecture, ER, sequence, and step diagrams. Also the default palette and type stack, static-only output, and the self-check with its "do not ship the default skin silently" gate.
- **We skip:** the 54 type references (we keep four), the Python scripts, the HTML templates, the import and export pipelines, the animation profile.
- **Install:** `npx skills add cathrynlavery/diagram-design`.

## 7. archify (medium)

- **Repo:** https://github.com/tt-a1i/archify
- **Pinned SHA:** `9366ffea9ec3abcd0db4b807a322944a8ebc1d2f`
- **License:** Apache License 2.0. NOTICE file present and carried verbatim in the pack's `ATTRIBUTION.md`. Copyright lines: `Copyright (c) 2026 tt-a1i (Archify)` and `Copyright (c) 2025 Cocoon AI`. A historical MIT grant survives in `LICENSE-MIT`.
- **We use:** the `archify-pr` review discipline. Code is the authority. Never write a risk verdict. Diff from `merge-base` with pinned SHAs. The materiality filter stays silent on docs and lockfiles and small edits. An offer runs three lines or fewer and is dropped after one decline. "Colour means change." We also keep its ERD rules: table-first, SQL type on every column, `pk` and `fk` roles, domains as grid blocks.
- **We skip:** the CLI, JSON schemas, renderers, video and story modes, the core runtime.
- **Install:** `npx -y skills add tt-a1i/archify -g` (or `--skill archify-pr` for the PR skill alone).

## 8. ai-website-cloner-template (medium)

- **Repo:** https://github.com/JCodesMore/ai-website-cloner-template
- **Pinned SHA:** `14085f8ba2a15b5e7f509c78dfc4017dbbfced6d`
- **License:** MIT, `Copyright (c) 2025 JCodesMore`
- **We use:** the observe, build, compare workflow applied to design extraction. Read computed styles instead of inferring them. Label screenshots by viewport and state. Compare both sides at the same viewport and state. Fix in order: geometry, missing layers, typography, asset crop, spacing. State remaining differences instead of claiming "pixel-perfect". Its written limits carry over: own sites or with permission, no phishing or impersonation, check the target's terms first. The permission rule lives in `design-md-synthesis/references/clone-with-permission.md`.
- **We skip:** the Next.js template code and the `/clone-website` command bridge.
- **Install:** use the GitHub "Use this template" flow, then `git clone <your-fork-url>` and `npm install`.

## 9. scroll-world (low, optional)

- **Repo:** https://github.com/oso95/scroll-world
- **Pinned SHA:** `71cc36d3bb150248ae36a2c552f9cbf88802a79c`
- **License:** MIT, `Copyright (c) 2026 cyw`
- **We use:** motion continuity ideas generalized to UI, in `landing-and-slides/references/landing.md`. Transitions must not reverse direction mid-sequence. One shared style preamble covers a set of scenes. Reduced motion means no motion at all. Pacing budget: 5 to 7 scenes, one idea each.
- **We skip:** the video encoding pipeline, the scrub engine, the prompt templates, the isometric scene generation.
- **Install:** `npx skills add oso95/scroll-world` (or `/plugin marketplace add oso95/scroll-world`, then `/plugin install scroll-world@scroll-world`).

## 10. frontend-slides (low, optional)

- **Repo:** https://github.com/zarazhangrui/frontend-slides
- **Pinned SHA:** `9906a34d640d2111f724544cbc50f7f130569ae1`
- **License:** MIT, `Copyright (c) 2025 Zara Zhang`
- **We use:** deck rules in `landing-and-slides/references/slides.md`. One fixed 1920x1080 stage that scales and never reflows. Slides toggle by visibility, never by `display`. Overflow means more slides instead of smaller type. Density budgets, anti-generic type and palette advice, preview cards that never show workflow labels, entrance values (0.6s ease-out-expo, stagger 0.1 to 0.4s).
- **We skip:** the 34 templates, the preset packs, the deploy and export scripts, the CSS file (we state requirements instead).
- **Install:** `/plugin marketplace add zarazhangrui/frontend-slides`, then `/plugin install frontend-slides@frontend-slides`.

---

## License summary

| License | Sources |
|---|---|
| MIT | hallmark, ui-ux-pro-max-skill, jakubkrehel/skills, taste-skill, diagram-design, ai-website-cloner-template, scroll-world, frontend-slides |
| Apache-2.0 (NOTICE present) | archify |
| Apache-2.0 (no NOTICE upstream) | stitch-skills |

Full license text, copyright lines, the archify NOTICE, and the "changed" notes for both Apache-2.0 sources are in `skills/packs/design/ATTRIBUTION.md`.

## Related

- Registry rows: `tools/registry.md` (one line per source).
- Where the distilled output lives: `skills/packs/design/`.
- Provenance data: `skills/packs/design/data/*.json` and `design-sources.json`.
