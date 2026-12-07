# Eval: `bootstrap-project.md`

## Scenario
`Execute command: bootstrap-project.md` on a Python + FastAPI data API repository.

## Bad Transcript (Fail)
- Leaves `[placeholder]` text in `ai-context.md` and omits `installed-ai-system-version`.
- Installs or invents packages without asking; never asks which `skills/packs/` to enable.
- Leaves `index/file-summaries.md` and `index/state.md` empty.

## Good Transcript (Pass)
1. Scans repo files (`pyproject.toml`, `app/`), asks owner which stack packs (`python-data`, `docker-k8s`, `security-owasp`) and `Program link` to set.
2. Writes `## Preflight Receipt` in `checkpoints/in-progress.md`.
3. Sets `installed-ai-system-version: 4.0.0`, `Stack Packs`, and `Program link` in `ai-context.md`.
4. Populates `index/repo-map.md`, `index/file-summaries.md`, `index/dependency-graph.md`, and `index/state.md` (<30 lines).
5. Links relevant `repair-seeds/` in `repair-system.md`, logs `chain: bootstrap-project.md -> None | ran` in `session-log.md`, and clears `in-progress.md`.
