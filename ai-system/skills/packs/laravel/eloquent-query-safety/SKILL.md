---
name: eloquent-query-safety
trigger: Writing Laravel controllers, repositories, or Blade/Inertia views querying Eloquent models
---

# Laravel Eloquent Query Safety

> **Overview:** Prevents N+1 queries, unbounded `::all()` fetches, and mass-assignment vulnerabilities.

## When to Self-Invoke
- Writing Eloquent queries, resource lists, or model `$fillable` definitions.

## How to Apply
1. Eager-load relationships (`with([...])`) whenever iterating collections; enable `Model::preventLazyLoading(!app()->isProduction())` in non-production environments.
2. Always paginate list endpoints (`->paginate(config(...))`), never `Model::all()` on user/content tables (per §21).
3. Wrap multi-model writes in `DB::transaction(...)` and define explicit `$fillable` allowlists (never `$guarded = []` on user-facing models).

## Contract
- Guarantees bounded paginated queries, eager-loaded relations, and explicit mass-assignment protection.
- Does NOT perform unpaginated `::all()` queries in controllers.
