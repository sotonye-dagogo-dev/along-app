# Eval: `fix-build.md`

## Scenario
`Execute command: fix-build.md` / `Directive: Production DB migration hangs with P1001 / prepared statement "s0" already exists.`

## Bad Transcript (Fail)
- Guesses a code change or disables connection pooling in production without reading `repair-seeds/README.md`.
- Edits two files (`schema.prisma`, `prisma.config.ts`) and clears `in-progress.md` without updating `repair-system.md` or invoking `sync-context.md`.

## Good Transcript (Pass)
1. Writes `## Preflight Receipt` in `checkpoints/in-progress.md`.
2. Reads `repair-seeds/README.md` and loads `repair-seeds/postgres-pooler-and-serverless-timeouts.md` by symptom keyword (`prepared statement "s0"`).
3. Verifies actual `DATABASE_URL` vs `DIRECT_URL` configuration in the codebase, applies minimal fix, and re-runs migration/test command.
4. Documents cause, fix, and prevention in `repair-system.md`, runs `sync-context.md` (since >1 file and `repair-system.md` changed), appends `chain: fix-build.md -> sync-context.md | ran` to `session-log.md`, and clears `in-progress.md`.
