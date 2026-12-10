# Generate Design Doc Command

> **Metadata**
>
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if the DESIGN.md convention or extraction skill changes

> **Overview:** Extracts colors, typography, spacing, and component patterns from a reference URL (via the registered browsing tool, if available) or existing markup into a new `design-references/<name>/DESIGN.md`. Uses the `design-token-extraction` skill. Never writes `design-system.md` directly.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Produces a self-contained `design-references/<name>/DESIGN.md` tagged with source + date | Does not overwrite `design-system.md` - promotion is a human decision |
| Extracts honestly, labeling whether tokens come from rendered output or markup | Does not invent tokens the source does not show |
| Uses the registered browsing tool when available; degrades otherwise | Does not make assumptions about specific AI tools |
| Keeps the file Tier 4 (reference only) | Does not add the reference to Tier 1/2 context |

**Chains to:** `None` mandatory. Logs a `checkpoints/session-log.md` entry with `chain: generate-design-md.md -> None | ran`.

---

## Required Inputs

A `Directive:` with a reference URL or path to markup/HTML.

## Optional Directives

```
Execute command: generate-design-md.md
Directive: URL https://example.com/design-reference - capture tokens under the name "competitor-x"
Directive: Existing markup at assets/reference.html - capture as "inspiration-y"
Directive: format stitch - capture from assets/reference.html as "brief-z"
```

The `format:` part is optional. Valid values: `classic` (default) and `stitch`. See `skills/design-token-extraction/references/design-md-convention.md` for what each format contains.

---

## Execution

1. **Load extraction skill and template.** Read `skills/design-token-extraction/SKILL.md` and `design-references/TEMPLATE/DESIGN.md`, and write `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Extraction skill, template, and preflight receipt are ready.

2. **Fetch source via browsing tool or markup.** Check `tools/registry.md` for a browsing tool to fetch the URL, or read the supplied markup path; label the basis (`rendered` or `markup`).
   - *Done when:* Source palette, typography, spacing, and component markup are inspected.

3. **Write `design-references/<name>/DESIGN.md`.** Populate tokens and patterns observed (no invented values). Tag with source URL/path + date pulled. List promotion candidates. Do not edit `design-system.md`. Write in the declared format: `classic` (default) uses the template's classic sections, `stitch` uses the numbered headings with `format: stitch` in the frontmatter. Set the `format:` metadata key to match the body.
   - *Done when:* New `DESIGN.md` file is saved in the declared format. The `format:` key matches. `design-system.md` is untouched.

4. **Log extraction and clear in-progress.** Append source, output path, promotion candidates, and `chain: generate-design-md.md -> None | ran` to `checkpoints/session-log.md`, then clear `checkpoints/in-progress.md`.
   - *Done when:* Session log updated and `in-progress.md` cleared.

---

## Before You Stop

- [ ] Extraction basis (`rendered` vs `markup`) explicitly labeled; no invented tokens
- [ ] Declared `format:` (`classic` or `stitch`) matches the body sections
- [ ] `design-system.md` was NOT modified
- [ ] `chain: generate-design-md.md -> None | ran` logged in `checkpoints/session-log.md`
- [ ] `checkpoints/in-progress.md` cleared
