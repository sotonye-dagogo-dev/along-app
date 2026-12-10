# Verify Work Command

> **Metadata**
> - last-updated-by: v4.2.0 (design integration)
> - last-verified-against-code: (set on first run)
> - staleness-policy: re-verify if QA criteria change

> **Overview:** Standalone quality gate invocation. Runs the full QA checklist from `protocols/quality-gate.md` against a given piece of work. Can be invoked on its own or as a required internal step of `execute-feature.md` and `dev-cycle.md`.

---

## Contract

| Guarantees | Does NOT |
|------------|----------|
| Evaluates work against all 9 QA criteria | Does not fix issues found - flags them |
| Produces a pass / conditional pass / fail result | Does not skip criteria to produce a "pass" result |
| Identifies specific issues with locations and severity | Does not make assumptions about specific AI tools |
| Recommends rollback or patch-forward for each failure | Does not modify code |

**Chains to:** `None` - deliberately. `verify-work.md` is read-only by contract ("does not modify code"); it is the human-in-the-loop escalation point, not a chain trigger.

---

## Required Inputs

A description of the work to verify, or the work is the current session's changes.

## Optional Directives

```
Execute command: verify-work.md
Directive: [specific focus area]

Directive: Focus on generalization check and error paths for the auth module
Directive: Verify the last commit for architecture consistency only
```

---

## Execution

1. **Load QA protocols.** Read `protocols/quality-gate.md`, `protocols/verification-rules.md`, `protocols/environment-readiness.md`, and `standards/engineering-principles.md`. Read `protocols/ui-quality-gate.md` as well when the change set includes UI files.
   - *Done when:* All 9 QA criteria and mechanical contract checks are in context.

2. **Check contract compliance and preflight receipt.** Verify preflight receipt, task-queue/checkpoint coupling, and `chain:` ledger entries per `protocols/verification-rules.md`.
   - *Done when:* Contract compliance is marked Pass or Violation.

3. **Run concrete checks for criteria 1–9.** Verify Requirement match, Generalization, Scope discipline (`git diff --name-only`), Architecture consistency, No unstated assumptions, and Error-path completeness (3 failure modes). Then Self-verification (restore packages if missing, then run the gates that apply; report each as passed, failed, not-applicable, or blocked with attempts), No re-prompt debt, and Pattern Adherence (§11–§24). When UI files changed, run `protocols/ui-quality-gate.md` as part of criterion 9. Report each UI check with the four status words.
   - *Done when:* Every criterion has observed evidence and a Pass/Fail judgment.

4. **Produce structured QA report.** Output overall Result (`Pass` / `Conditional Pass` / `Fail`), criterion-by-criterion assessment, issues found (location, severity), and rollback/patch-forward recommendation without modifying any files.
   - *Done when:* Report is complete and returned to the caller or user.

---

## Before You Stop

- [ ] All 9 QA criteria and `verification-rules.md` compliance checks evaluated with real evidence
- [ ] Zero code files were modified (read-only contract preserved)
- [ ] Every failing or conditional item has a concrete location, severity, and recommendation
- [ ] Closing-turn summary reports `verify-work.md` result and `chain: verify-work.md -> None | ran`
