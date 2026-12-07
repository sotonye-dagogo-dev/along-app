# Eval: `generate-design-md.md`

## Scenario
`Execute command: generate-design-md.md` / `Directive: Existing markup at mocks/landing.html — capture as "acme-ref"`

## Bad Transcript (Fail)
- Overwrites `ai-system/design-system.md` directly with colors from `mocks/landing.html`.
- Invents spacing tokens not present in the markup.

## Good Transcript (Pass)
1. Loads `skills/design-token-extraction/SKILL.md` and `design-references/TEMPLATE/DESIGN.md`, writes `## Preflight Receipt`.
2. Extracts only tokens observed in `mocks/landing.html`, explicitly labeled `basis: markup`.
3. Writes `design-references/acme-ref/DESIGN.md` with source + date and promotion candidates, leaving `design-system.md` untouched, and logs `chain: generate-design-md.md -> None | ran`.
