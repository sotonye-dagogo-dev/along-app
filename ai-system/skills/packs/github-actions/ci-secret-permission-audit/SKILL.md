---
name: ci-secret-permission-audit
trigger: Auditing or authoring GitHub Actions triggers, permissions, or third-party action references
---

# CI Secret & Permission Audit

> **Overview:** Blocks script-injection via issue/PR payloads, overly broad `GITHUB_TOKEN` permissions, and leaked secrets.

## When to Self-Invoke
- Adding `issue_comment`, `pull_request_target`, `workflow_call`, or secret-consuming workflow steps.

## How to Apply
1. Never interpolate `${{ github.event.comment.body }}`, `issue.title`, or `head_ref` directly inside `run:` shell scripts - always bind them via `env:` first.
2. Declare explicit minimal `permissions:` at job level (`contents: read` by default; `write` only on jobs that push or comment).
3. Never use `pull_request_target` checking out untrusted fork code with repository secrets; pin third-party actions by major tag or SHA and guard against missing optional secrets cleanly.

## Contract
- Guarantees env-bound untrusted payloads and least-privilege workflow `permissions:`.
- Does NOT inline untrusted GitHub event strings directly into shell commands.
