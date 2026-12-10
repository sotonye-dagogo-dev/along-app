---
name: ssr-hydration-guard
trigger: Writing Angular components or services that touch DOM, timers, canvas, storage, or browser globals
---

# Angular SSR Hydration Guard

> **Overview:** Prevents `window is not defined`, `getContext` null errors, and hydration mismatches in Angular SSR/prerender builds.

## When to Self-Invoke
- Using `window`, `document`, `localStorage`, `setInterval`, `requestAnimationFrame`, `IntersectionObserver`, or `<canvas>` in Angular.

## How to Apply
1. Inject `PLATFORM_ID` and gate browser-only APIs with `isPlatformBrowser(this.platformId)` or `afterNextRender()`.
2. Provide CSS-first visibility/layout fallbacks so prerendered HTML stays readable if JS or observers delay.
3. Sanitize `HttpErrorResponse` messages before displaying to users (never expose raw backend URLs on status `0`).
4. Verify with `ng build` (including SSR/prerender) rather than `ng serve` alone.

## Contract
- Guarantees zero SSR ReferenceErrors and graceful non-JS initial render.
- Does NOT access browser globals at class field initialization or `ngOnInit` unguarded.
