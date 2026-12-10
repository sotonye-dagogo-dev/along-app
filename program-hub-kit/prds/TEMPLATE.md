# PRD: <project>

> status: draft | last-updated: YYYY-MM-DD | owner: Sotonye
> Reading order for models: sections 1-3, then 5-6, then 7. Section 11 lists what NOT to decide alone.

## 1. Problem and target user
## 2. Goals and non-goals (explicit)
## 3. Domain model (entities, states, invariants)
## 4. Users and flows (short numbered flows)
## 5. Interfaces
- CLI: commands, flags, exit codes
- API: OpenAPI path (contract-first)
- Package: public functions and types
- UI: screens
## 6. Architecture
- Core engine, adapters, provider interfaces, plugin points
## 7. Config and privacy model
- Where config lives, secrets handling, what is never stored
## 8. Milestones (vertical slices)
| Slice | Scope | Acceptance criteria (checkable) | Learn-first? (hand-write) |
## 9. Test strategy (pyramid, property tests, fixtures)
## 10. Deployment and CI plan
## 11. Open questions / decisions needing the owner
## 12. Skills this project proves (maps to skill-gap-matrix.md)
## 13. Out of scope for v1
