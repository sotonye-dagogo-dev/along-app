---
name: design-md-synthesis
trigger: a DESIGN.md needs to be written or extended from an existing interface or a reference site
---

# DESIGN.md Synthesis

> **Overview:** Produce a `DESIGN.md` that captures an interface's visual system in one of two formats: the classic format (default) or the Stitch-compatible format. Both formats are valid. Also covers extracting a design from a live site, which is allowed only for the user's own sites or with permission.

## When to Self-Invoke

- `generate-design-md.md` runs and the format part says `stitch`.
- A project has no `DESIGN.md` and one is needed for `design-token-extraction`.
- A stakeholder wants a design brief a generation tool can consume.

## How to Apply It

1. **Pick the format.** Classic is the default. Stitch-compatible is for tools that read the six-heading structure. The section mapping lives in `design-references/TEMPLATE/DESIGN.md` and in `skills/design-token-extraction/references/design-md-convention.md`.
2. **Gather evidence.** Read the project's token file, stylesheet, and screenshots. If the source is a live site, follow `references/clone-with-permission.md` first.
3. **Synthesize.** Write the chosen format using `references/synthesis-steps.md`. For Stitch format details, read `references/stitch-format.md`.
4. **Check quality before you stop:**
   - Every color has a descriptive name, a hex value, and a functional role.
   - Near-duplicate colors are merged or their difference is explained.
   - Geometry is described in natural language (rounded, tight, airy), not class names.
   - The format tag in the metadata header matches the body.
   - No em dashes. Short sentences. See `standards/writing-standard.md`.

## Contract

- Guarantees a complete `DESIGN.md` in the declared format with the mapping table satisfied and a `format:` metadata tag.
- Does NOT mix formats in one body. Does NOT invent tokens the project does not use. Does NOT extract a site without the permission rule checked.

Deeper material: `references/stitch-format.md`, `references/synthesis-steps.md`, `references/clone-with-permission.md`.
Pass/fail cases: `evals/`.
