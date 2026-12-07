# Angular SSR, Standalone Directives & Template Type Safety

- **Source Project(s):** `portfolio-website`, `signature-app`
- **Keywords:** Angular SSR, getContext null, isPlatformBrowser, NG0304, TS-998113, NG5, NG2, IconProp, HttpErrorResponse, corrupted node_modules

## Symptom

1. Angular SSR crashes with `window is not defined`, `Cannot read properties of null (reading 'getContext')`, or hangs on `setInterval` / `requestAnimationFrame`.
2. Build fails with `NG0304: 'app-x' is not a known element`, `TS-998113: DirectiveName is not used within the template`, `NG5: Argument of type 'number' is not assignable to 'string'`, or `NG2: Type 'IconDefinition | null' is not assignable to 'IconProp'`.
3. Build suddenly fails with `Could not resolve "@angular/core"` (missing `./fesm2022/core.mjs`) or Node v25 breaks legacy Angular build/test tooling.
4. UI displays raw `HttpErrorResponse.message` containing internal backend URLs when a network/CORS request fails with status `0`.

## Root Cause

1. Browser-only DOM/canvas/timer APIs invoked outside `isPlatformBrowser(this.platformId)` or `afterNextRender()`.
2. Standalone component `imports: [...]` drifted from template usage; template `@for` / `*ngFor` index (`number`) passed where string ID was expected; nullable icon helper returned `IconDefinition | null` into `<fa-icon [icon]>`.
3. Corrupted `node_modules` install or unsupported bleeding-edge Node runtime version.
4. Unsanitized `err.message` forwarded directly to toast/alert state.

## Fix

1. Guard all DOM, canvas `getContext()`, `setInterval`, and `requestAnimationFrame` calls with `isPlatformBrowser(platformId)` or `afterNextRender()`, and add CSS fallbacks when directives enhance visibility/animation.
2. Keep standalone component `imports` synced with template selectors; use strict non-null fallback icons for `IconProp`; type template helper params accurately.
3. Pin Node LTS in `.nvmrc` / `engines`; on missing `.mjs` inside `@angular/*`, delete `node_modules` and reinstall cleanly (`npm ci`).
4. Map `status === 0` and `HttpErrorResponse` via a friendly user-facing error helper that never exposes backend URLs.

## How to Verify

- Run `ng build` (including SSR/prerender if enabled) and test in a browser with JS disabled/throttled to confirm initial SSR HTML renders cleanly.
- Trigger offline/network failure in dev tools and confirm error UI shows a clean message with no internal URL.

## Prevention

- Pin Node LTS in CI and local `.nvmrc`; guard every browser global behind Angular platform checks.
