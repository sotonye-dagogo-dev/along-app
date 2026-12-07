---
name: transactional-service-boundary
trigger: Writing Spring Boot service methods that perform multi-step DB writes or call external APIs
---

# Spring Boot Transactional Service Boundary

> **Overview:** Prevents partial DB writes, swallowed rollbacks, and holding DB connections open during slow HTTP calls.

## When to Self-Invoke
- Adding `@Transactional` methods or orchestrating DB writes alongside external provider calls (payments, email, queues).

## How to Apply
1. Never hold an open `@Transactional` DB transaction across synchronous external HTTP calls; commit state transitions (`PENDING`), call provider, then update in a short second transaction or outbox/saga.
2. Watch for Spring AOP self-invocation (`this.method()` skips `@Transactional`); extract into a separate bean if needed.
3. Explicitly set `rollbackFor = Exception.class` when checked exceptions must trigger rollback, and use pessimistic/optimistic locking (`@Version`) on balance/inventory updates.

## Contract
- Guarantees explicit atomicity boundaries per engineering principle §12.
- Does NOT mix long external network I/O inside an open database transaction.
