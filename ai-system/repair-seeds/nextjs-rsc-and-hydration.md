# Next.js App Router: RSC Boundaries, Async Request APIs, Hydration & CSP Images

- **Source Project(s):** `crelab`, `nld`, `asset-mgmt`, `along-app`
- **Keywords:** Hydration failed, Event handlers cannot be passed to Client Component, cookies() async, Edge Runtime, bcryptjs, digest 3220325878, remotePatterns, CSP img-src

## Symptom

1. `Error: Event handlers cannot be passed to Client Component props` or `useState`/`useEffect` error in Server Components.
2. Next.js 15 runtime/type error on synchronous `cookies()` or `headers()`.
3. `src/middleware.ts` fails Edge Runtime build because a shared `auth.ts` transitively imports `bcryptjs` or `jsonwebtoken` (Node-only APIs).
4. Production crashes with `An error occurred in the Server Components render... digest: ...` when `generateMetadata` throws on DB error or `<Image>` encounters an unconfigured external URL blocked by `images.remotePatterns` / CSP `img-src`.
5. `Hydration failed` from `window`/`localStorage`/`Date.now()`, or Google GSI `renderButton` throwing React `removeChild NotFoundError` when mutating a React-managed node.

## Root Cause

1. Non-serializable props (column render functions, `onClick` handlers, raw `Date`/class instances) passed across Server -> Client boundary.
2. `middleware.ts` importing general server auth helpers instead of an Edge-safe token verifier (`jose`).
3. Unhandled DB exceptions inside `generateMetadata()` and rigid `next/image` host allowlists on user-supplied external image URLs.
4. Third-party DOM widgets mutating elements inside React's virtual DOM tree.

## Fix

1. Keep Server -> Client props strictly JSON-serializable (pass column keys/metadata, resolve cell formatters inside the Client Component).
2. Always `await cookies()` and `await headers()` in Next.js 15+.
3. Split Edge-safe JWT/cookie verification (`lib/auth-edge.ts`) from Node-only password hashing/DB lookups (`lib/auth.ts`).
4. Wrap `generateMetadata` DB calls in `try/catch` with safe fallbacks; mark arbitrary external `https:` URLs `unoptimized` on `<Image>` and align CSP `img-src`.
5. Mount DOM-mutating widgets (maps, GSI buttons) into an empty ref container guarded against React reconciliation/double-init.

## How to Verify

- Run `next build` (not just `next dev`) - production RSC serialization and Edge Runtime bundling checks only run fully during build.
- Test SSR response with curl/Playwright to verify zero hydration warnings and fallback metadata on DB error.

## Prevention

- Never import Node-only crypto/DB modules into `middleware.ts` or client-reachable barrels.
- Treat external user-supplied URLs as untrusted hosts (avoid strict `next/image` optimizer crashes) and wrap all `generateMetadata` fetches in `try/catch`.
