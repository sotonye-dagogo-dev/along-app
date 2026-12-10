# UI, CSS Tokens, Tailwind v4 & Dark Mode Failures

- **Source Project(s):** `along-app`, `crelab`, `homewolves`, `harvesthub-reboot`
- **Keywords:** dark mode white-on-white, Tailwind v4, @tailwind, whitespace-nowrap, sticky rail clipped, double header, hover-only button, raw Tailwind colors

## Symptom

1. Inputs, selects, or notice cards have unreadable white-on-white text in dark mode while looking fine in light mode.
2. `@tailwind base; @tailwind utilities;` produces zero styles or custom grid/theme classes fail in Tailwind v4.
3. Buttons used as two-sided rows overflow narrow containers (`whitespace-nowrap` + fixed `h-10` + single wrapper `<span>`), or sticky sidebars clip cards below the fold with no scroll.
4. Icon-only remove buttons are invisible on touch devices (`opacity-0 group-hover:opacity-100`), or nested layouts render duplicate header chrome.
5. Rich-text / blog prose renders unstyled because `prose-*` classes lack `@tailwindcss/typography` or are overridden by inline styles.

## Root Cause

1. Hardcoded `#FFFFFF` backgrounds or inline `var(--custom-var, #hex)` fallbacks bypassed semantic light/dark theme tokens (`--surface`, `--text-primary`).
2. Tailwind v4 uses `@import "tailwindcss";` and `@theme` in CSS instead of v3 `@tailwind` directives.
3. Base UI primitives hardcoded layout constraints (`whitespace-nowrap`, fixed heights) or lacked viewport-offset `max-h-[calc(100vh-offset)] overflow-y-auto` on sticky rails.
4. Semantic tokens were halved (setting background token without paired foreground token) or raw palette utilities (`text-emerald-600`, `bg-amber-100`) leaked into components.

## Fix

1. Pair every surface/background semantic token with its matching foreground token; remove hardcoded hex colors and un-themed CSS variable fallbacks.
2. Use Tailwind v4 `@import "tailwindcss"` + `@theme` tokens and ensure `@tailwindcss/typography` plugin is registered when using `prose`.
3. Support wrapping/multiflex layouts on universal button/card primitives; cap sticky rails with `max-h-[calc(100vh-2rem)] overflow-y-auto overscroll-contain` on both skeleton and live states.
4. Ensure destructive/remove controls are visible by default on touch/mobile (`opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100`).

## How to Verify

- Toggle light, dark, and system themes across forms, modals, and notice banners; verify contrast on every input/select/card.
- Test sticky sidebars on 768px-tall viewports and narrow 360px mobile screens for overflow/clipping.

## Prevention

- Enforce design tokens and universal components via `design-system.md` and `universal-component-check` skill (principles §5, §13, §14).
