---
name: orm-n-plus-one-review
trigger: Writing Django views, serializers, querysets, or DRF viewsets
---

# Django ORM N+1 & Pagination Review

> **Overview:** Eliminates N+1 database queries, unbounded querysets, and missing transaction guards in Django/DRF.

## When to Self-Invoke
- Adding Django models, `QuerySet` chains, `ModelSerializer` nested fields, or list API views.

## How to Apply
1. Pair foreign-key traversals with `.select_related(...)` and many-to-many / reverse relations with `.prefetch_related(...)`.
2. Enforce pagination (`DEFAULT_PAGINATION_CLASS` + configurable `PAGE_SIZE`) on all list views/viewsets (per §21).
3. Wrap multi-step writes in `with transaction.atomic():` and assert query-count ceilings in tests using `assertNumQueries()`.

## Contract
- Guarantees bounded paginated querysets, atomic multi-writes, and verified query counts.
- Does NOT serialize un-prefetched nested relations in list endpoints.
