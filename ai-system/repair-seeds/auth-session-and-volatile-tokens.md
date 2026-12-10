# Auth, Session Propagation & Volatile Security Tokens

- **Source Project(s):** `crelab`, `along-app`, `homewolves`, `nld`, `cis_backend`
- **Keywords:** Unauthorized, new Headers(), redirect loop, reset token expired, infinite loading, immutable fields, role enum translation

## Symptom

1. Authenticated server pages/APIs throw `Unauthorized` immediately after sign-in.
2. Middleware redirects `/admin` -> `/admin/login` in a 307 loop when an invalid/stale cookie is present.
3. Password-reset or verification tokens return `"Expired or Invalid"` seconds after issuance, or verify links show false success while `emailVerified` stays `false`.
4. Guest dashboard routes hang forever on `"Loading..."` because hydration never resolves when no token exists.
5. Cross-platform auth breaks when incompatible platform role enums are collapsed into a single global enum.

## Root Cause

1. Session helper called `getSession({ headers: new Headers() })` instead of forwarding incoming request `headers()`.
2. Middleware checked only cookie *presence* instead of validating session/signature and clearing invalid cookies.
3. Security tokens (password reset, OTP, email verify) were stored in volatile memory or an unreachable cache fallback instead of durable persistent storage.
4. Client auth context only set `hydrated = true` when a token existed; client-omitted immutable fields were accepted by server endpoints without server-side stripping/enforcement.

## Fix

1. Always forward `await headers()` (from `next/headers`) or `req.headers` to session lookups; validate signatures/sessions in middleware and clear invalid cookies on redirect.
2. Store all security tokens (hashed) in durable database tables with explicit `expiresAt` and atomic single-use consumption (`UPDATE ... WHERE usedAt IS NULL AND expiresAt > NOW()`).
3. Always finalize `hydrated = true` in a `finally` block even when unauthenticated so guest redirects fire deterministically.
4. Enforce immutable/server-owned fields on the server (never trust client-omitted fields), and translate platform-specific role vocabularies via a config-backed mapping layer rather than collapsing enums prematurely.

## How to Verify

- Sign in -> hard reload protected SSR route -> verify session resolves.
- Tamper with session cookie -> hit protected route -> confirm single redirect to login (no loop) and cookie cleared.
- Issue password-reset token across server restarts/instances -> confirm token validates once and rejects replay.

## Prevention

- Never construct empty `new Headers()` in server session lookups.
- Security tokens must always be durable, hashed, single-use, and server-verified.
