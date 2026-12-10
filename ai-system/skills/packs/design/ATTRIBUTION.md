# ATTRIBUTION - `design` pack

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first license audit)
> - staleness-policy: re-check whenever a source SHA in `tools/integrations/design-sources.md` moves

> **Overview:** Every third-party source behind this pack, its pinned commit, its license, its copyright line, what we took, and what we left. Also the license texts we are required to keep.

---

## Changed note (applies to every source)

Everything in this pack was **rewritten in our own words**. We copied no source file, no prose passage, no script, and no asset. The only verbatim third-party text in this pack is the `archify` NOTICE. It is reproduced in full below because Apache-2.0 requires it when material from that project informs a distribution. Facts and numbers (durations, ratios, sizes) are recorded with provenance and are not creative expression.

Where a source's wording survives as a short term of art (for example "Floor" and "Reflex" tiers), that term names the concept it named upstream. It is attributed here.

---

## 1. hallmark

- **Repo:** https://github.com/Nutlope/hallmark at `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`
- **License:** MIT. Copyright (c) 2026 Hallmark contributors.
- **We took:** the four-tier gate model (Floor, Reflex, Finish, Ledger) and the audit versus redesign mode split. We also took the static-first check order and the numeric thresholds (contrast, focus, motion, layout, copy budgets).
- **We skipped:** `sloplint.mjs`, the gate numbering, brand stamps, judged reviews, genre profiles.
- **Changed:** yes. All prose rewritten, numbering dropped, brand-specific steps removed.

## 2. ui-ux-pro-max-skill

- **Repo:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill at `9ea32acb021f2a8cc1389cc941f9219c75d16e8e`
- **License:** MIT. Copyright (c) 2024 Next Level Builder.
- **We took:** query discipline rules, the accessibility-first priority order, and small numeric subsets (motion durations, chart thresholds, ten palette recipes, a font-pair shortlist) stored in `data/`.
- **We skipped:** the 3.17MB CSV directory, the font and icon lists, the stack files, `search.py`, design-system persistence.
- **Changed:** yes. Rows were selected, shortened to `id`/`value`/`note`, and re-keyed with provenance. No CSV file was copied.

## 3. jakubkrehel/skills

- **Repo:** https://github.com/jakubkrehel/skills at `185cb53a3035d48212cb9b553770400c89e249f3`
- **License:** MIT. Copyright (c) 2026 Jakub Krehel.
- **We took:** exact values for motion, typography, color, layout and accessibility, plus the review mechanics (domain order, severity ladder, finding cap, escalation triggers, fix ladder).
- **We skipped:** the 17 skill files, lint scripts, agent manifests.
- **Changed:** yes. Values were grouped into our reference files and restated in our sentence patterns.

## 4. stitch-skills

- **Repo:** https://github.com/google-labs-code/stitch-skills at `7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a`
- **License:** Apache License 2.0. No NOTICE file exists upstream. Per-file source headers read "Copyright 2026 Google LLC".
- **We took:** the DESIGN.md section structure (headings 1 to 6 plus optional 7), the "descriptive name (#hex) for role" color pattern, natural-language geometry, and the quality checklist.
- **We skipped:** the Stitch MCP server, every script, upload and screen-generation skills, project IDs.
- **Changed:** yes. The heading structure is a functional spec. All body prose is ours. See the Apache note below.

## 5. taste-skill

- **Repo:** https://github.com/Leonxlnx/taste-skill at `952435f63acece7d2fcb4b4d3c1786c1c43603e0`
- **License:** MIT. Copyright (c) 2026 Leonxlnx.
- **We took:** page-kind budgets, one-section-per-screen, hover values, one signature moment, and the honesty bans.
- **We skipped:** dealer scripts, `gate.mjs`, `starter.html`, kit files, named-site framing.
- **Changed:** yes. Rules restated without its house terminology.

## 6. diagram-design

- **Repo:** https://github.com/cathrynlavery/diagram-design at `28471cd234817497e551aac4bbbdd4120ea800ef`
- **License:** MIT. Copyright (c) 2025 Cathryn Lavery.
- **We took:** the complexity budget, the six connector rules, the 4px grid, and the accessible SVG contract. We also took four diagram type rules, the default palette and type stack, the static-only rule, and the self-check gate.
- **We skipped:** the other 50 type references, Python scripts, HTML templates, import and export pipelines, animation profile.
- **Changed:** yes. Rules condensed; no template file copied.

## 7. archify

- **Repo:** https://github.com/tt-a1i/archify at `9366ffea9ec3abcd0db4b807a322944a8ebc1d2f`
- **License:** Apache License 2.0. Copyright (c) 2026 tt-a1i (Archify) and Copyright (c) 2025 Cocoon AI. NOTICE carried in full below. A historical MIT grant survives upstream in `LICENSE-MIT`.
- **We took:** the `archify-pr` review discipline (code as authority, no risk verdicts, three-dot diff from `merge-base`, materiality filter, three-line offer, "colour means change"). We also took the ERD table-first rules.
- **We skipped:** the CLI, JSON schemas, renderers, video and story modes, the core runtime.
- **Changed:** yes. Discipline restated as our review habits. NOTICE reproduced below as Apache-2.0 requires.

## 8. ai-website-cloner-template

- **Repo:** https://github.com/JCodesMore/ai-website-cloner-template at `14085f8ba2a15b5e7f509c78dfc4017dbbfced6d`
- **License:** MIT. Copyright (c) 2025 JCodesMore.
- **We took:** the observe, build, compare workflow and the written limits (own sites or with permission, no phishing or impersonation, check the target terms first).
- **We skipped:** the Next.js template code and the `/clone-website` bridge.
- **Changed:** yes. Workflow restated for design extraction only.

## 9. scroll-world

- **Repo:** https://github.com/oso95/scroll-world at `71cc36d3bb150248ae36a2c552f9cbf88802a79c`
- **License:** MIT. Copyright (c) 2026 cyw.
- **We took:** two continuity ideas generalized to UI (no direction reversal mid-sequence, reduced motion means no motion).
- **We skipped:** the video pipeline, scrub engine, prompt templates, scene generation.
- **Changed:** yes.

## 10. frontend-slides

- **Repo:** https://github.com/zarazhangrui/frontend-slides at `9906a34d640d2111f724544cbc50f7f130569ae1`
- **License:** MIT. Copyright (c) 2025 Zara Zhang.
- **We took:** fixed-stage scaling, visibility toggling, overflow-to-more-slides, density budgets, anti-generic type and palette advice, preview authenticity, entrance values.
- **We skipped:** 34 templates, preset packs, deploy and export scripts, the CSS file.
- **Changed:** yes.

---

## MIT License (applies to sources 1, 2, 3, 5, 6, 8, 9, 10)

Copyright lines, in source order:

- Copyright (c) 2026 Hallmark contributors
- Copyright (c) 2024 Next Level Builder
- Copyright (c) 2026 Jakub Krehel
- Copyright (c) 2026 Leonxlnx
- Copyright (c) 2025 Cathryn Lavery
- Copyright (c) 2025 JCodesMore
- Copyright (c) 2026 cyw
- Copyright (c) 2025 Zara Zhang

Text:

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## Apache-2.0 sources

### archify (NOTICE, verbatim)

The upstream NOTICE file reads:

```
Archify
Copyright (c) 2026 tt-a1i (Archify)
Copyright (c) 2025 Cocoon AI

Archify is distributed under the Apache License, Version 2.0 (LICENSE),
except where a file, package manifest, or third-party notice specifies otherwise.
The separately versioned DeepSeek Harness adapter remains MIT; its bundled
Skill retains the license of the immutable source selected in release.json.

Code and contributions received under the MIT License through pre-transition
commit 82c7e0f089a02a4d514714adf37dc2061682da5f remain available under their
original terms. Previously published releases keep their existing licenses. The complete historical MIT
copyright and permission notice is preserved in LICENSE-MIT. This transition
does not revoke existing MIT grants or assert a new patent grant on behalf of
historical contributors.

Archify originated from Cocoon-AI/architecture-diagram-generator:
https://github.com/Cocoon-AI/architecture-diagram-generator

Third-party components retain their own licenses; see THIRD_PARTY_NOTICES.md
and the license files beside those components. Names and logos do not imply
official endorsement, and the software license grants no general trademark
permission.

These software licenses cover Archify's embedded runtime and templates, not
ownership of a user's authored content, business data, or source repository.
```

**Changed note:** the material we took from archify was rewritten. We copied no file. The NOTICE is reproduced because the project's review discipline informed this distribution.

### stitch-skills

- License: Apache License 2.0, `http://www.apache.org/licenses/LICENSE-2.0`. Read from the upstream `LICENSE` file at the pinned SHA.
- NOTICE: none exists upstream at that SHA. Nothing to carry.
- Copyright: the LICENSE file has no filled copyright line (upstream template placeholder). Per-file source headers read "Copyright 2026 Google LLC".

**Changed note:** the DESIGN.md section structure we adopted is a functional spec. All prose in this pack is ours. The Apache license and any NOTICE obligations are satisfied by this file and by keeping the source link and SHA above.

Full Apache-2.0 license text: https://www.apache.org/licenses/LICENSE-2.0 (also present in both repos' `LICENSE` files at the pinned SHAs).

---

## Where each source landed

| Source | Pack location |
|---|---|
| hallmark | `ui-quality-gates/` |
| ui-ux-pro-max-skill | `data/`, `ui-quality-gates/` |
| jakubkrehel/skills | `interface-review/`, `data/` |
| stitch-skills | `design-md-synthesis/` |
| taste-skill | `landing-and-slides/` |
| diagram-design | `diagram-authoring/` |
| archify | `diagram-authoring/`, `interface-review/` |
| ai-website-cloner-template | `design-md-synthesis/references/clone-with-permission.md` |
| scroll-world | `landing-and-slides/` |
| frontend-slides | `landing-and-slides/` |

Install commands for the sources themselves: `tools/integrations/design-sources.md`.
