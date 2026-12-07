---
name: signals-component-architecture
trigger: Creating or reviewing Angular standalone components, templates, directives, or reactive state
---

# Angular Signals & Template Strictness

> **Overview:** Keeps standalone component imports clean, reactive state deterministic, and strict template types green.

## When to Self-Invoke
- Adding standalone components, `@for`/`@if` templates, icon bindings, or Signal/computed state.

## How to Apply
1. Keep `imports: [...]` exact — remove unused directives (`TS-998113`) and import every custom selector (`NG0304`).
2. Use Signals (`signal`, `computed`, `effect` only for side effects) and `OnPush` change detection; derive totals/stats from source arrays instead of duplicating counters.
3. Keep strict template typing intact (never pass nullable icon definitions where non-null `IconProp` is required, or numeric `@for` `$index` to string ID params).

## Contract
- Guarantees strict `ng build` / `ngc` template typecheck compliance.
- Does NOT leave unused standalone imports or duplicated derived state.
