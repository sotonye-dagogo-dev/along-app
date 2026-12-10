# Design Integration Plan (v4.2.0)

> **Metadata**
> - last-updated-by: design-integration-plan (v4.2.0)
> - last-verified-against-code: (set after implementation)
> - staleness-policy: re-verify when a design source is re-pinned or the design pack changes

> **Overview:** Plan for integrating ten third-party design resources into the design flow and releasing v4.2.0. The operator asked for this plan before the work starts. The work covers a source index, an optional `design` pack, an extended DESIGN.md convention, and a UI quality gate protocol. It also covers agent duties, two new MCP tools, and release metadata.

---

## 1. Goal and Hard Rules

**Goal:** Give agents better design judgment (quality tiers, exact values, review checklists, diagram rules, DESIGN.md synthesis) without coupling the core framework to any product.

**Rules that bind this work:**

1. Backward compatible. No command renumbering. No new quality criterion. A 4.1.0 project must still pass `check_system_health`.
2. No whole-repo copies. Distill rules in our own words. Copy data only when it is small. Keep license text, copyright notices, and (for Apache-2.0) the NOTICE plus a "changed" note in the pack's `ATTRIBUTION.md`.
3. Config and metadata driven. No third-party names in `protocols/`, `commands/`, `agents/`, or `standards/`. Third-party names live in `tools/integrations/` and the pack only.
4. New text follows `standards/writing-standard.md`: short sentences, active voice, no em dashes. Run `check_writing_standard` on every new file.
5. Every `SKILL.md` stays under 150 lines. Detail goes in `references/`. Each skill gets `evals/` like `design-token-extraction`.
6. The cloning workflow is described only for the user's own sites or with permission. The pack says so in writing.

---

## 2. Pinned Sources

Clones live outside the repo at `%TEMP%\opencode\design-sources`. Each SHA is the shallow-clone HEAD at time of review. Licenses were read from each `LICENSE` file directly.

| # | Repository | Commit SHA | License (copyright) | Priority |
|---|---|---|---|---|
| 1 | `Nutlope/hallmark` | `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` | MIT (2026 Hallmark contributors) | High |
| 2 | `nextlevelbuilder/ui-ux-pro-max-skill` | `9ea32acb021f2a8cc1389cc941f9219c75d16e8e` | MIT (2024 Next Level Builder) | High |
| 3 | `jakubkrehel/skills` | `185cb53a3035d48212cb9b553770400c89e249f3` | MIT (2026 Jakub Krehel) | High |
| 4 | `google-labs-code/stitch-skills` | `7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a` | Apache-2.0 (no NOTICE file; per-file headers say 2026 Google LLC) | High |
| 5 | `Leonxlnx/taste-skill` | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | MIT (2026 Leonxlnx) | Medium |
| 6 | `cathrynlavery/diagram-design` | `28471cd234817497e551aac4bbbdd4120ea800ef` | MIT (2025 Cathryn Lavery) | Medium |
| 7 | `tt-a1i/archify` | `9366ffea9ec3abcd0db4b807a322944a8ebc1d2f` | Apache-2.0 with NOTICE (2026 tt-a1i, 2025 Cocoon AI) | Medium |
| 8 | `JCodesMore/ai-website-cloner-template` | `14085f8ba2a15b5e7f509c78dfc4017dbbfced6d` | MIT (2025 JCodesMore) | Medium |
| 9 | `oso95/scroll-world` | `71cc36d3bb150248ae36a2c552f9cbf88802a79c` | MIT (2026 cyw) | Low (optional pack only) |
| 10 | `zarazhangrui/frontend-slides` | `9906a34d640d2111f724544cbc50f7f130569ae1` | MIT (2025 Zara Zhang) | Low (optional pack only) |

**License facts to settle:** none outstanding. Two Apache-2.0 sources were checked for a NOTICE file: `archify` has three (root plus two nested), `stitch-skills` has none. `archify` also carries a historical MIT grant in `LICENSE-MIT` and third-party notes in `THIRD_PARTY_NOTICES.md`.

---

## 3. What We Use and What We Skip

| Source | We use | We skip |
|---|---|---|
| hallmark | Four-tier gate model: Floor (never ships, not waivable), Reflex (default, waivable up to three times with a recorded reason), Finish (reported, never blocking), Ledger (note only). Two modes: audit (report only, changes no files) and redesign (rebuild that keeps content, wiring, files, brand). Static checks first, render checks only when a browser tool exists. Exact thresholds: text contrast 4.5:1, large text and UI parts 3:1, focus ring 3:1 and instant, reduced-motion fallback on every animation, no `transition: all`, no horizontal scroll 320 to 1920, container 1360 to 1520px with gutters of at least 120px at 1920, about 80 words per screen, hero visible at 1280x800 without scroll, prose measure 45 to 75ch, control height 44 to 52px on marketing pages and 32 to 40px in app UI, running text at least 12px, one sticky header only, no purple-to-blue gradient, no emoji icons, no invented metrics or testimonials. | The `sloplint.mjs` linter (231KB), the gate numbering scheme as-is, brand-specific stamps and `.hallmark/` files, judged step-7 reviews, genre profiles. |
| ui-ux-pro-max-skill | Query discipline (one dominant intent, 2 to 5 terms, retry once, label a fallback, never fabricate a result), the priority order (accessibility first, 44x44px touch target with 8px spacing, CLS under 0.1, base 16px text at line-height 1.5), and small numeric facts from its CSVs (motion durations, chart selection and volume thresholds, a short palette and font-pair list). | The 3.17MB of CSV data (40 files), the 1,934-row font list, 105 icons, 23 stack files, `search.py`, design-system persistence. |
| jakubkrehel/skills | Exact values for the review skill: motion durations by size (150/250/350 to 450ms, exit shorter than enter), spring with bounce 0, press scale 0.96 over 150ms, typography line-heights (display 1.1, body 1.5 to 1.6), letter-spacing rules, size floors (16px body, 14px inputs, 13px captions), measure 60 to 75 characters, contrast thresholds (WCAG AA 4.5:1, AAA 7:1, large 3:1; APCA Lc 75 body, 60 non-body, 45 large, 30 solid icons), 15-degree hue rule for "one color, one meaning", layout gaps (group gap 2x inner gap, 16px nesting, 12px between adjacent controls), target size 24x24 minimum with 44x44 aim, focus ring 3:1, reflow at 320px and 200% zoom, the review order and severity ladder, the 15-finding cap, the escalation triggers, and the fix ladder (delete, use platform, reuse, correct value, add). | The 17 skills as files, their lint scripts, agent manifests. |
| stitch-skills | The DESIGN.md synthesis format: section headings 1 to 6 (plus optional 7), colors written as "descriptive name (#hex) for role", geometry in natural language, quality checklist (every color named with hex and role, near-duplicate colors merged), and the pattern of injecting a design-system block into later prompts. | The Stitch MCP server, all scripts, upload and generation skills, project IDs. Format only. |
| taste-skill | Landing judgment: classify the page kind first (six kinds) and apply that kind's budget, one section per screen, hover values (card lift 2px, photo zoom 1.02 to 1.03), one signature moment per page, bans on scroll-fade cards, parallax text, scroll-jacking, violet in the page's own design, invented reviews and figures, hand-drawn logos, real-photo budgets per kind, and honest address/contact data. | The dealer scripts, `gate.mjs`, `starter.html`, kit files, the "match a named site" framing. |
| diagram-design | Complexity budget (max 9 nodes, 12 arrows, 2 accent elements, 2 callouts; past 9 nodes it is two diagrams), when not to draw (list, table, or one sentence instead), six connector rules (orthogonal paths with rounded elbows, arrow labels of 14 characters or fewer on an opaque mask, no stacked strokes closer than 12px, fan attach points spaced, no routing behind a non-endpoint node, mask drawn before the node it clears), the 4px geometry grid, the accessible SVG contract (`role="img"`, `aria-labelledby`, `<title>` first, `<desc>` one sentence), type rules for architecture, ER, sequence and step diagrams, the default palette and type stack, static-only output, and the self-check plus "do not ship the default skin silently" gate. | The 54 type references (we keep four), Python scripts, HTML templates (we describe structure, we do not copy them), import and export pipelines, animation profile. |
| archify | The `archify-pr` discipline: code is the authority, never write a risk verdict (banned words: SAFE, LOW RISK, MERGEABLE, NO IMPACT), diff from `merge-base` with pinned SHAs, a materiality filter (stay silent on docs, lockfiles, formatting, tests-only, and single-point edits; offer only for cross-module topology, async or state-machine, schema, or public API changes), an offer of three lines or fewer that is dropped after one decline, and "colour means change". ERD rules: table-first, every column with SQL type, `pk`/`fk` roles, domains as grid blocks. | The CLI, JSON schemas, renderers, video and story modes, the core runtime. |
| ai-website-cloner-template | The four-step observe, build, compare workflow applied to design extraction: read computed styles instead of inferring them, label screenshots by viewport, scroll and state, compare both sides at the same viewport and state, fix in order (geometry, missing layers, typography, asset crop, spacing), and state remaining differences instead of claiming "pixel-perfect". Plus its written limits: own sites or with permission, no phishing or impersonation, check the target's terms first. | The Next.js template code and the `/clone-website` command bridge. |
| scroll-world (low) | Motion continuity ideas generalized to UI: transitions must not reverse direction mid-sequence, one shared style preamble for a set of scenes, reduced motion means no motion at all, and pacing budgets (5 to 7 scenes, one idea per scene). | The video pipeline, scrub engine, prompt templates, isometric scene generation. |
| frontend-slides (low) | Deck rules: one fixed 1920x1080 stage that scales and never reflows, slides toggled by visibility and never by `display`, overflow means more slides rather than smaller type, density budgets (1 to 3 bullets when a speaker leads, 4 to 8 when reading first), anti-generic type and palette advice, preview cards that never show workflow labels, and entrance values (0.6s ease-out-expo, stagger 0.1 to 0.4s). | The 34 templates, preset packs, deploy and export scripts, the CSS file (we state requirements). |

---

## 4. Data We Keep (small)

All data lives in `skills/packs/design/data/` as JSON. Each file has a `sources` map (id to repo, SHA, path, license) and each record carries a `src` id, so provenance survives any copy. Target: under 8KB per file, under 120 records total.

| File | Records (approx.) | Kind values | Comes from |
|---|---|---|---|
| `thresholds.json` | 20 | `contrast`, `focus`, `target`, `responsive` | hallmark, jakubkrehel, ui-ux-pro-max |
| `motion.json` | 24 | `motion` | jakubkrehel, ui-ux-pro-max, frontend-slides, hallmark |
| `typography.json` | 18 | `typography` | jakubkrehel, ui-ux-pro-max, stitch-skills |
| `layout.json` | 16 | `layout` | hallmark, jakubkrehel, stitch-skills |
| `charts.json` | 12 | `chart` | ui-ux-pro-max |
| `palettes.json` | 10 | `palette` | ui-ux-pro-max (subset of 194 rows) |
| `topics.json` | 14 | manifest: topic to file list | ours |

No CSV, no script, and no asset from any source is copied. Facts and numbers are not creative expression; provenance is recorded anyway.

---

## 5. Deliverables

### 5.1 Source index (Tier 3)

- `tools/integrations/design-sources.md` - one section per source: repo, pinned SHA, license, what we use, what we skip, and the install command for teams that want the full source. Install commands are `npx skills add <owner>/<repo>` or the plugin commands where that is the documented path.
- `tools/integrations/design-sources.json` - the same facts as data: `repo`, `sha`, `license`, `copyright`, `use`, `skip`, `install`, `priority`. This file is what `search_design_data` provenance and the registry row point at.
- `tools/registry.md` - one row per source (append-only, one line each), verdict `adopt (distilled)` for the high and medium set, `reference-only` for the two low-priority repos.

### 5.2 Optional pack `skills/packs/design/`

```
skills/packs/design/
  PACK.md                     covers, when to install, skill list
  ATTRIBUTION.md              per source: repo, SHA, license, copyright, used, skipped,
                              changed note; MIT text; archify NOTICE verbatim; Apache pointers
  data/                       topics.json + 6 small data files (section 4)
  ui-quality-gates/           SKILL.md + references/{tiers.md, static-checks.md, checklist.md} + evals/
  interface-review/           SKILL.md + references/{accessibility.md, layout.md, writing.md,
                              typography.md, color.md, motion.md, escalation.md} + evals/
  design-md-synthesis/        SKILL.md + references/{stitch-format.md, synthesis-steps.md,
                              clone-with-permission.md} + evals/
  diagram-authoring/          SKILL.md + references/{budget-and-connectors.md, types.md,
                              output-spec.md} + evals/
  landing-and-slides/         SKILL.md + references/{landing.md, slides.md} + evals/
```

Skill intent:

- `ui-quality-gates` - Floor and Reflex tiers, contrast, focus, reduced motion, responsive checks. Works with or without a browser.
- `interface-review` - accessibility, layout, writing, typography, color, motion, with exact values and an escalation list.
- `design-md-synthesis` - produce a DESIGN.md in our format or the Stitch-compatible format, plus the permission rule for cloning a live site.
- `diagram-authoring` - architecture, ERD, sequence, PR explainer diagrams.
- `landing-and-slides` - low priority, optional: landing pages and slide decks.

`skills/packs/README.md` gains row 12 (`design`). `skills/README.md` line about "11 initial packs" becomes 12.

### 5.3 DESIGN.md convention

- `design-references/TEMPLATE/DESIGN.md` keeps every existing section, then adds a **Formats** block: format A (classic, default) and format B (Stitch-compatible), plus a section mapping table (classic section to Stitch section, with notes on what format B adds: atmosphere, roles, natural-language geometry, generation notes).
- `skills/design-token-extraction/references/design-md-convention.md` gets the same mapping table and the rule that either format is valid, tagged with `format:` in the metadata header.
- `commands/generate-design-md.md` accepts both: a `format:` part in the `Directive:` (default `classic`), step 3 writes the chosen format, and the "Before You Stop" list checks the declared format. No renumbering of steps.

### 5.4 Agents, protocol, and links

- `protocols/ui-quality-gate.md` (new, core, always present): when the gate applies (CSS, HTML, TSX, JSX, Vue, Svelte, Astro, SCSS changes) and which of two modes runs (browser available, or static fallback). It names the four status words from `environment-readiness.md` and the static fallback checks. The checks are contrast math against 4.5:1 and 3:1, token use with no raw values, and focus order read from markup. Also reduced-motion presence and responsive rules at 320px and 200%. Each check reports as passed, failed, not-applicable, or blocked. No third-party names.
- `protocols/quality-gate.md` criterion 9 gains a link to the new protocol. Criteria stay 1 to 9.
- `commands/verify-work.md` step 1 reads the new protocol; step 3 runs it for UI changes. "All 9 QA criteria" wording is unchanged.
- `commands/plan-feature.md` step 1 reads it when UI work is in scope; step 3 states which checks apply and which mode will run.
- `agents/planner.md` - plan UI work with breakpoints, accessibility targets, and gate mode.
- `agents/implementer.md` - build to tokens, run the static checks before handoff, no raw values.
- `agents/reviewer.md` - run the gate, cite `file:line` and the exact value that fails.
- `agents/tester-qa.md` - cover contrast math, focus order, reduced motion, and breakpoints; report the four status words.

### 5.5 MCP server

- `mcp-server/lib/design.js` (new): `getDesignGuidance(paths, topic)` reads `skills/packs/design/data/topics.json` and returns the listed reference files. `searchDesignData(paths, kind, query)` reads the six data files. It filters by `kind` and a case-insensitive substring over `value`, `note`, and `id`, then returns matches with provenance resolved through the file's `sources` map. Both return `{available: false, reason}` when the pack is missing, so a project without the design pack keeps working.
- `mcp-server/lib/server.js` registers `get_design_guidance` and `search_design_data`; server version fallback becomes `4.2.0`.
- `mcp-server/lib/readiness.js` adds a `ui` flag: true when any changed path ends in a UI extension (`.css`, `.scss`, `.less`, `.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`, `.svg`). It also adds a note pointing at `protocols/ui-quality-gate.md`.
- `mcp-server/lib/kit.js` `check_system_health` adds a warn-only check for `protocols/ui-quality-gate.md` (same pattern as the v4.1 files, so a 4.1.0 project still passes with `ok: true`).
- Tests: guidance returns content for a known topic, and guidance degrades without the pack. Data search matches and carries provenance, and it filters by kind. The `ui` flag fires for UI paths and stays false for docs. Both new tools are listed by the MCP client. Existing assertions update: `skills.packs.length` 11 to 12.

### 5.6 Release metadata

- `CHANGELOG.md` gains a `[4.2.0]` section above `[4.1.0]`, in the same shape as the 4.1.0 entry (what changed, upgrade line).
- `VERSION` becomes `4.2.0`. `mcp-server/package.json` version becomes `4.2.0`.
- `index/repo-map.md` gains rows for `ai-system/protocols/ui-quality-gate.md`, `ai-system/skills/packs/design/`, and `ai-system/tools/integrations/design-sources.*`.
- `index/file-summaries.md` gains entries for the new MCP module, the new protocol, the pack, and the source index.
- `README.md` in this repo: pack count 11 to 12, one line about the design flow additions.

---

## 6. Compatibility Strategy

| Risk | Mitigation |
|---|---|
| 4.1.0 project runs new health check | New file check is warn only. `ok` depends on errors only. |
| Criteria count changes | No criterion added. The new protocol is linked from criterion 9. |
| Pack absence breaks a project | Pack is optional by design. Both new tools answer `available: false`. No core file requires the pack. |
| Vendor neutrality scan fails | New protocol, agent edits, and command edits contain no product names. Third-party names stay in `tools/integrations/` and the pack. |
| Command count drift | No command added or renamed. Tests keep asserting 17 commands and 17 evals. |
| Em dash regression | Every new file goes through `check_writing_standard` before the release step. |

---

## 7. Verification Plan

1. `npm test` in `mcp-server/` - all tests pass, including the new ones.
2. `check_system_health` on this template - `ok: true`, 0 errors.
3. `check_writing_standard` on the kit - 0 em dashes.
4. Line count check: every new `SKILL.md` under 150 lines.
5. Manual: `get_design_guidance` with a bad topic returns the topic list, not a crash.
6. Manual: `search_design_data` with an empty query returns all records of a kind.
7. Report: files added, files changed, what we skipped and why, license questions.

---

## 8. Rollout After v4.2.0

1. Commit nothing until the operator reviews (this workspace keeps changes uncommitted by convention so far).
2. Run `Execute command: pull-template-update.md` in `default-template`, upstream is this local kit at 4.2.0. The operator gave express approval for the operation this command will propose.
3. Update READMEs of all three projects where they describe packs, protocols, or tools.
4. `.github-workflows` needs no change from this release unless its README lists kit features.

---

## 9. Risks and Open Questions

- **Data size creep.** If a data file grows past its target, cut records rather than raise the target.
- **Two DESIGN.md formats can confuse an agent.** The `format:` metadata field and the mapping table are the mitigation.
- **Stitch format is Apache-2.0.** We copy its heading structure (a functional spec) and rewrite all prose. ATTRIBUTION.md carries a "changed" note and the license pointer. No NOTICE exists upstream to carry.
- **archify NOTICE is long.** ATTRIBUTION.md carries it verbatim because the materiality rules we distilled came from that repo.
- **Cloning rules are a legal surface.** The pack states the permission rule in the skill body and in `clone-with-permission.md`, not only in a reference.
