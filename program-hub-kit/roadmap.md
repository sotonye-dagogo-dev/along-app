# Program Roadmap

> last-updated: 2026-12-01 | current-phase: 0

## Principles

- AI speeds up scaffolding, boilerplate, tests, and docs. It does not speed up understanding. Plan the timeline around that.
- **Learn-first gate:** for each NEW stack, write the first vertical slice by hand (or with AI as tutor only). Then use AI for breadth. Reason: interviews and live assessments test what you can explain and write without help.
- **Review gate:** AI-written code that you cannot explain does not count as "learned" in the skill matrix.
- Max 2 active projects at once.
- Every phase ends with: deployed, tested, documented, one public post written by the owner.

## Phases (AI-adjusted)

| Phase | Weeks | Focus | Anchor | Exit criteria |
|-------|-------|-------|--------|---------------|
| 0 | 1 | Foundation | Hub repo, PRD template, ai-system v3.1 adopted | Hub live; all active repos link to it |
| 1 | 2-5 | Cloud, CI/CD, containers | Deploy an existing project (Crellab/Transact/Along service) to AWS free tier | Terraform + GH Actions + Docker; k8s run on kind/k3d; Cloud Practitioner passed |
| 2 | 4-13 | Data analysis kit | `data-kit` (Python core, CLI, API, Angular UI, package) | v0.1 on PyPI; RAG/AI layer optional and off by default |
| 3 | 12-19 | Payments connector | Spring Boot | Provider interface, webhooks, idempotency, bank-transfer proof flow |
| 4 | 18-26 | Legal blog (Laravel) + timetable generator | Two projects, staggered | Both deployed; solver benchmarks documented |
| 5 | 26+ | Email manager (.NET), scheduler (open source), ads tracker, healthcare | One at a time | Per project exit criteria in its PRD |
| Side | always | ai-system v4, DSA, security, certs | See `ai-system-v4-upgrade-plan.md` | Tracked in `skill-gap-matrix.md` |

Overlap in weeks is intended: phase N+1 starts while phase N is in polish.

## Weekly rhythm

- DSA: 4 x 45 min (hand-written, timed, no AI)
- Theory/docs for the active stack: 3-4 sessions
- Build: the rest
- Public post: 1 per week (owner-written)
- Friday: run `update-program` and review `skill-gap-matrix.md`

## Re-plan triggers

Re-plan if: a phase runs over by more than 50%, a listing trend changes, or a project is blocked for 2 weeks.
