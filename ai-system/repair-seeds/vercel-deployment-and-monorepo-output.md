# Vercel & Monorepo Deployments: Output Paths, CVE Blocks, Build Cache & Fluid CPU Exhaustion

- **Source Project(s):** `homewolves`, `crelab`, `along-app`, `asset-mgmt`, `bed-ch`
- **Keywords:** NEXT_OUTPUT_DIR_MISSING, unused_function, vercel-build, CVE-2025-66478, PrismaClientInitializationError, Fluid Active CPU, 504, FUNCTION_INVOCATION_TIMEOUT

## Symptom

1. Monorepo deploys fail with `NEXT_OUTPUT_DIR_MISSING`, `Missing script: "vercel-build"`, or `[unused_function]` globs matching nothing.
2. Deploy blocked with `Vulnerable version of Next.js detected` (`CVE-2025-66478`).
3. Cached Vercel builds throw `PrismaClientInitializationError` (`@prisma/client` stale after schema change) or `Can't resolve 'postgres'` when a route dynamically imports a root-only package.
4. Hosting pauses due to **Fluid Active CPU** exhaustion, or routes hit `504 FUNCTION_INVOCATION_TIMEOUT` (10s Hobby limit).

## Root Cause

1. Monorepo Vercel dashboard Root Directory (`apps/web`) vs repo-root `vercel.json` paths (`functions` / `outputDirectory` / `vercel-build` script) misaligned.
2. Vercel caches `node_modules`, skipping `prisma generate` unless explicitly wired in `postinstall` or build script; workspace hoisting hides missing package-level dependencies (`postgres`).
3. Global `Cache-Control: public, max-age=0, must-revalidate` in `next.config.*` defeated static/CDN caching; unthrottled background `setInterval` polling ran in hidden browser tabs; cache-hit code re-ran expensive CPU transforms on every poll.

## Fix

1. Align Root Directory, `outputDirectory`, and `vercel.json` `functions` globs; declare every runtime dependency directly in the workspace `package.json` that imports it; run `prisma generate` in `postinstall` and build scripts.
2. Upgrade Next.js to a patched release; never pin vulnerable minor/patch versions.
3. Remove catch-all `Cache-Control` headers from `next.config.*`; use `s-maxage` + `stale-while-revalidate` per public read route; pause client polling when `document.hidden` is true; store pre-enriched snapshots in cache so cache hits do zero heavy recomputation.

## How to Verify

- Run the exact production build command from the configured Vercel Root Directory (`npm run build` / `vercel build`).
- Inspect response `Cache-Control` headers on static assets and public endpoints; verify polling stops when tab is hidden.

## Prevention

- Keep every workspace's `package.json` self-contained for its runtime imports.
- Audit invocation volume (polling cadence, middleware scope, cache bypasses) and per-request CPU cost before optimizing I/O.
