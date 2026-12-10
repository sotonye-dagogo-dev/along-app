---
name: multi-stage-dockerfile-hardening
trigger: Creating or editing a Dockerfile, .dockerignore, or container build script
---

# Multi-Stage Dockerfile Hardening

> **Overview:** Prevents root containers, bloated images, missing transitive monorepo dependencies, and baked-in secrets.

## When to Self-Invoke
- Writing or debugging a `Dockerfile`, `compose.yaml`, or container startup crash.

## How to Apply
1. Use multi-stage builds (`builder` -> minimal `runtime` image) and run the final container as a non-root user (`USER node` / dedicated UID).
2. For monorepo workspaces (`pnpm`/`npm` workspaces), ensure transitive hoisted dependencies are present in the runtime stage (e.g., `pnpm deploy --prod` or Next.js `standalone` output - avoids `Cannot find module` at runtime).
3. Include a `.dockerignore` excluding `.git`, `node_modules`, `.env*`, and local caches; never bake secrets into `ENV`/`ARG` layers.

## Contract
- Guarantees non-root minimal runtime images with verified workspace dependency resolution.
- Does NOT copy `.env` secrets or root-owned dev artifacts into production images.
