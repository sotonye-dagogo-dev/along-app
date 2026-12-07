# Project Registry

> last-updated: 2026-12-01
> Status values: `idea` | `prd` | `active` | `polish` | `shipped` | `paused`

| Project | One-line purpose | Primary stack | Status | Repo | PRD | Skills proved |
|---------|------------------|---------------|--------|------|-----|---------------|
| data-kit | Data analysis toolkit: web, CLI, API, package; optional AI config helper | Python + Angular | prd | (tbd) | prds/data-kit.md | Python data, RAG, packaging |
| payments-connector | Provider-agnostic payments with bank-transfer proof and held-payment flow | Spring Boot | idea | | | Java, webhooks, idempotency |
| legal-blog | Zikoko-style legal content hub | Laravel + Vue | idea | | | PHP, CMS, SEO |
| timetable-generator | Education timetables: lessons, exams, invigilation, clash-free | Java/Python solver + Angular | idea | | | Algorithms, constraints |
| email-manager | Send and track email via providers | .NET | idea | | | C#, queues |
| scheduler | Open-source calendar/timetable/study planner | React/Next + API + CLI | idea | | | OSS, licensing |
| ads-tracker | Ad platform and conversion tracking kit | tbd | idea | | | Event pipelines |
| healthcare | Dynamic healthcare tool (synthetic data only) | tbd | idea | | | Compliance design |
| ai-system | Vendor-neutral AI dev framework (v3 -> v4) | Markdown | active | Sotonye0808/ai-system-template | ai-system-v4-upgrade-plan.md | Tooling |

## Shared design rules for the tool projects

- Core engine + adapters (CLI, API, package, UI). Contract-first (OpenAPI).
- No project-owned database for tool projects. User config lives locally, in the user's DB, or in the user's source.
- Provider interfaces for anything external (payments, email, ads, LLM).
- Optional MCP server so AI models can call the kit.
- AI features are opt-in, bring-your-own-key, and cache their output as reusable config.
