---
name: ef-core-migration-safety
trigger: Editing EF Core DbContext, entities, LINQ queries, or migrations in .NET
---

# EF Core Migration & Query Safety

> **Overview:** Prevents captive-DbContext errors, unbounded queries, and unsafe auto-migrations in production.

## When to Self-Invoke
- Modifying EF Core entities, `DbContext` queries, or startup migration hooks.

## How to Apply
1. Keep `DbContext` scoped (or use `IDbContextFactory` in background workers/singletons — never inject scoped `DbContext` into a singleton).
2. Use `.AsNoTracking()` on read-only queries and explicit `.Take()`/`.Skip()` pagination on all list endpoints.
3. Never run destructive `EnsureDeleted()` or unreviewed `Database.Migrate()` blindly at multi-instance startup; generate idempotent SQL scripts or run explicit migration jobs.

## Contract
- Guarantees safe `DbContext` lifetimes, paginated no-tracking reads, and explicit migrations.
- Does NOT inject scoped `DbContext` into singleton services.
