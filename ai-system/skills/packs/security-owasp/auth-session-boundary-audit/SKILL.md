---
name: auth-session-boundary-audit
trigger: Implementing or modifying login, registration, password reset, RBAC middleware, or user-owned resource endpoints
---

# Auth & Session Boundary Audit

> **Overview:** Closes common OWASP auth pitfalls: empty-header null sessions, volatile reset tokens, client-trusted immutable fields, and IDORs.

## When to Self-Invoke
- Touching auth routes, middleware, token generation, or tenant/user-scoped queries.

## How to Apply
1. Validate session signatures/tokens in middleware (not cookie presence alone) and forward live request headers — never construct empty `new Headers()`.
2. Store password-reset/verification tokens hashed in durable persistent storage with short TTL and atomic single-use consumption.
3. Enforce resource ownership (`WHERE id = ? AND userId = session.userId`) and strip immutable/privileged fields (`role`, `status`, `verified`) server-side on every mutating endpoint.

## Contract
- Guarantees server-side ownership checks, durable single-use security tokens, and immutable-field protection.
- Does NOT trust client-supplied user IDs, roles, or status flags.
