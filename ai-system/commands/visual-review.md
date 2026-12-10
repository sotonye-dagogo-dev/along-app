# Visual Review Command

> **Metadata**
>
> - last-updated-by: v4 upgrade
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if the design system or browsing capability changes

> **Overview:** Opens a preview/deployment URL (or local dev server address) and compares the rendered output against `design-system.md` tokens and any relevant `design-references/*/DESIGN.md`. Reports drift as findings. Does **not** modify code - same contract shape as `verify-work.md`.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Compares rendered output against the design system and pulled references | Does not modify any code |
| Spot-checks responsive breakpoints and universal components (§13) per spec | Does not silently fail if browsing is unavailable - states it explicitly |
| Reports drift with the same severity vocabulary as the quality gate | Does not fake a visual check that did not happen |
| Degrades to static comparison when no browsing tool is registered | Does not make assumptions about specific AI tools |

**Chains to:** `None` - read-only by contract. Findings feed `verify-work.md` or the next implementation pass as deliberate invocations. Logs a `checkpoints/session-log.md` entry with `chain: visual-review.md -> None | ran`.

---

## Required Inputs

A `Directive:` with a preview URL, deployment URL, or local dev server address.

## Optional Directives

```
Execute command: visual-review.md
Directive: URL [preview/deployment/local address]

Directive: URL https://preview.example.com - focus on the checkout flow
Directive: URL http://localhost:3000 - spot-check the navbar at mobile breakpoints
```

---

## Execution

1. **Load design baseline and write preflight receipt.** Read `design-system.md`, check `design-references/`, and write `## Preflight Receipt` in `checkpoints/in-progress.md`.
   - *Done when:* Design tokens, universal component specs, and preflight receipt are ready.

2. **Discover registered browsing tool.** Check `tools/registry.md` and active session tools; if no browsing tool is available, state so explicitly and switch to static component comparison.
   - *Done when:* Mode (`live-browsing` or `static-fallback`) is explicitly selected.

3. **Inspect target UI.** Open the URL in the browsing tool (or read target component files via `index/repo-map.md` in static fallback) across desktop and mobile breakpoints.
   - *Done when:* Rendered/static token usage, breakpoints, and §13 universal components are observed.

4. **Flag token and layout drift.** Record location, severity (`blocking`/`major`/`minor`), and exact mismatch against `design-system.md` or `design-references/*/DESIGN.md` without modifying code.
   - *Done when:* Drift list is complete with evidence.

5. **Log review and clear in-progress.** Append review summary + `chain: visual-review.md -> None | ran` to `checkpoints/session-log.md`, clear `checkpoints/in-progress.md`, and output the report.
   - *Done when:* Session log updated, `in-progress.md` cleared, and report returned.

---

## Before You Stop

- [ ] Mode (`live-browsing` vs `static-fallback`) explicitly stated - no faked visual checks
- [ ] Zero code files were modified (read-only contract preserved)
- [ ] `chain: visual-review.md -> None | ran` logged in `checkpoints/session-log.md`
- [ ] `checkpoints/in-progress.md` cleared
