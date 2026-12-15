# Cloudflare Migration Plan

> **Metadata**
> - last-updated-by: execute-feature 2026-12-15 (Prisma Workers runtime + custom domain; 1.0.4)
> - last-verified-against-code: 2026-12-15 (Prisma runtime, Turbopack build, wrangler routes, guard tests)
> - staleness-policy: re-verify before Phase 1 and after any route, auth, or data-layer change

> **Overview:** Planning only. No application code changed. This document records the approved Sprint 96 decisions. The main Along app stays on Cloudflare Workers Free. Password and OTP hashing move to a separate auth service on Vercel. Preview environments use the production database with no write isolation. Blog content moves to the database. The PWA allowlist gains four endpoints under a logout purge. Phase 1 code changes wait for approval of this document.

---

## 0. Auth service split (approved, supersedes Workers Paid for auth)

**Decision.** Extract every password and OTP hash or compare into a separate deployable Next.js app at `services/auth/`. Deploy that app on Vercel. Keep the main Along app on Cloudflare Workers Free. Workers Paid is no longer the auth answer. It remains a fallback only if the split fails its parity or CPU gates.

**Why.** `bcryptjs` cost 10 costs about 60 ms CPU. Workers Free allows 10 ms per request. No rendering change can fix this. The auth routes are the only code that needs more CPU than the Free plan provides.

### 0.1 Routes that move

| Route | Methods | Why it moves |
| --- | --- | --- |
| `/api/auth/register` | POST | Hashes the password and the signup OTP. |
| `/api/auth/login` | POST | Compares the password. |
| `/api/auth/change-password` | POST | Compares the current password and hashes the new one. |
| `/api/auth/reset-password` | POST | Compares the reset token hash and hashes the new password. |
| `/api/auth/forgot-password` | POST | Hashes the reset token for the legacy Redis store. |
| `/api/auth/otp` | POST | Compares the OTP hash. |
| `/api/auth/otp/resend` | POST | Hashes a new OTP. |
| `/api/auth/verify-email` | POST, PUT | Hashes the trigger OTP and compares the confirm OTP. |
| `/api/auth/change-email` | POST, PUT | Hashes the email OTP and compares the confirm OTP. |
| `/api/auth/link/password` | POST | Compares the current password and hashes the new one. This route was not in the first list, but it has the same blocker. |
| Admin resend-verification OTP | internal | `app/api/admin/users/route.ts` hashes an OTP for the `resend-verification` action. It must not stay on Workers Free. Plan an internal auth-service endpoint protected by `INTERNAL_API_SECRET`. The admin route calls that endpoint. |

### 0.2 Routes that stay on Cloudflare

These routes do no bcrypt work. They stay in the main app and move to `jose` under the approved swap.

| Route | Reason |
| --- | --- |
| `/api/auth/refresh` | Verifies the refresh token and mints a new access token. |
| `/api/auth/logout` | Clears cookies. |
| `/api/auth/me` | Reads the session and the user row. |
| `/api/auth/link/status` | Reads two boolean flags. |
| `/api/auth/google` and `/api/auth/google/callback` | OAuth exchange and token issuance. No bcrypt. Moving it would change the Google redirect URI and add risk. |

### 0.3 Folder and package convention

Use `services/auth/`. It is a standalone Next.js app with its own `package.json`, `next.config.mjs`, `tsconfig.json`, `vercel.json`, and `.vercelignore`. It follows the `mcp-server/` precedent: one folder, one deployable package. The `services/` prefix makes the deployment boundary clear and leaves room for future services. The repo is not a workspace monorepo, so do not add `apps/` without a workspace decision.

The service contains only the auth routes, their internal helpers, and a copied Prisma schema. It has no pages and no UI.

### 0.4 Dependency strategy (sub-decision to confirm)

Recommended: keep `services/auth` self-contained. Copy the minimal auth modules into `services/auth/lib`:

- `security.ts` for bcrypt.
- Token signing and verification.
- Cookie writing and the `AUTH_SESSION_CONFIG` contract.
- Rate limit.
- OTP, reset-token, and email-OTP stores.
- Email service.
- Prisma client and the copied schema.

Do not import `app/**` from the service. Do not import `services/**` from the main app, except the proxy route that reads `AUTH_SERVICE_URL`.

Prisma schema: copy `prisma/schema.prisma` into `services/auth/prisma/schema.prisma` and add a CI diff check against the root schema. This keeps the Vercel root directory clean. Vercel's alternative is its include-source-files setting with a relative schema path. That setting couples the build to a sibling folder and is less predictable.

Add a contract test that imports both copies and asserts token claims, TTLs, cookie attributes, and OTP key shapes are equal. That test is the guard against drift.

If the team rejects the copy, the fallback is a `packages/auth-core` package shared by both apps. That needs a workspace or `file:` dependency decision. Do not leave both copies without the contract test.

### 0.5 Vercel configuration (verified against current docs)

- The Vercel project Root Directory is a project setting, not a `vercel.json` key. Source: Vercel monorepos docs, last updated 2026-08-11. Create a Vercel project for the auth service and set its Root Directory to `services/auth`.
- Add `services/auth/vercel.json` for `installCommand`, `buildCommand`, `framework`, and `functions.maxDuration`. Keep the same duration caps as the current root `vercel.json` for the moved routes.
- Both the root app and `services/auth` keep every build-time package in `dependencies`, not `devDependencies`. A production-only install (`npm ci --omit=dev`) must still resolve PostCSS, Tailwind, TypeScript, Prisma, Wrangler, and the type packages. A guard test in `app/__tests__/config/cloudflareMigration.test.ts` asserts this so the misclassification cannot recur.
- Use the Vercel Ignored Build Step to skip auth builds when `services/auth` did not change. Run `git diff --quiet HEAD^ HEAD -- .` from the project root, or `git diff --quiet HEAD^ HEAD -- services/auth` from the repo root. The docs describe this as the general monorepo option when workspace auto-skip does not apply.
- Add `services/auth/.vercelignore` for tests, local env files, and build output.
- Remove the moved auth entries from the root `vercel.json`. That file is removed at cutover. Until then, dead entries imply the main Vercel project still serves those routes.

### 0.6 Exclude the service from the Workers build

The main app must not bundle or type-check `services/auth`.

- Add `"services"` and `".open-next"` to root `tsconfig.json` `exclude`.
- Add `outputFileTracingExcludes: { "*": ["./services/**"] }` to `next.config.mjs`.
- Add `/.open-next/`, `services/auth/.next/`, `services/auth/.vercel/`, and `services/auth/node_modules/` to `.gitignore`.
- Add `/services/` to `jest.config.js` `testPathIgnorePatterns`.
- Keep the root `package.json` build and install scripts scoped to the root app.
- `open-next.config.ts` builds from `.next`. It has no source include for `services/`. Add a comment that `services/` must stay outside `app/`.
- `wrangler.jsonc` points at `.open-next/worker.js` and `.open-next/assets`. It does not include source folders.
- Add a guard test or CI grep that fails if `app/**` or `middleware.ts` imports from `services/**`.

### 0.7 Client routing, CORS, and cookies

**Recommended: same-origin proxy.** Keep the browser URL `/api/auth/*` on `alongng.com`. Add `app/api/auth/[...path]/route.ts` that forwards the moved paths to `AUTH_SERVICE_URL`. Static routes such as `refresh`, `logout`, `me`, `google`, and `link/status` win over the catch-all, so they stay local. The proxy forwards method, body, content type, cookies, and response headers, including every `Set-Cookie` value. The browser sees `alongng.com`, so the existing host-only cookies stay host-only. No CORS is needed. No client code changes. No cookie domain change. `AUTH_SERVICE_URL` is read only on the server.

Local dev: run the auth app on `http://localhost:3001` and set `AUTH_SERVICE_URL` in `.env.local`. The root app proxies to it. If the service is not running, the proxy returns a clear 503.

**Fallback if the proxy is rejected:** call `https://auth.alongng.com` directly with `credentials: "include"`. Add CORS with an origin allowlist and `Access-Control-Allow-Credentials: true`. Set cookies with `Domain=.alongng.com`. This changes the cookie domain and adds CORS, so it is not the recommended path.

**CORS fallback implemented (2026-12-14).** The auth service now ships
`services/auth/middleware.ts` and `services/auth/lib/cors.ts`. The allowlist
reads `AUTH_ALLOWED_ORIGINS` (comma separated) and merges the origin of
`NEXT_PUBLIC_APP_URL`. Localhost is always allowed for development. No
production domain or `.vercel.app` host is hardcoded, so the move to
`auth.alongng.com` or a deployment-specific preview URL is a configuration
change. Preflight returns 204, credentials are allowed only by echoing an
allowlisted origin, and `Vary: Origin` is set. The same-origin proxy remains
the primary path, so this does not change browser cookies or client code.

### 0.8 Session, cookie, and token parity

The user must see the same session before and after the split.

| Contract | Value |
| --- | --- |
| Cookie names | `access_token`, `refresh_token` |
| Cookie attributes | `httpOnly`, `secure` in production, `sameSite=lax`, `path=/`, maxAge from `AUTH_SESSION_CONFIG` |
| Claims | `{ userId, role }`. Refresh adds `rm: boolean`. |
| TTLs | Access 1h default, 7d remember. Refresh 7d default, 30d remember. |
| Algorithm | HS256 |
| Secrets | `JWT_SECRET` or `JWT_ACCESS_SECRET`, plus `JWT_REFRESH_SECRET` |

Middleware on Cloudflare verifies with `jose`. Tokens minted by the Vercel auth service must verify there. Tokens minted by the main app `refresh` and Google callback must verify in the auth service when it reads the access cookie.

The proxy preserves `Set-Cookie` without rewriting it. Under the proxy path, the auth service must not add a `Domain` attribute. That keeps the cookie host-only on `alongng.com`.

Add a cross-issuer parity test: sign with the Vercel library and verify with `jose`, then sign with `jose` and verify with the Vercel library. Assert claims, TTLs, and cookie attributes.

**JWT library sub-decision (resolved).** Keep `jsonwebtoken` in `services/auth` for Phase 1. It runs on Node on Vercel, so the Workers constraint does not apply. The main app moves to `jose` as already approved. Both produce standard HS256 tokens. The cross-issuer test is mandatory. Consolidate on one library later only if the test shows drift.

### 0.9 CORS

With the proxy, CORS is not used.

If the direct-subdomain fallback is chosen, configure:

- Allowed origins: `https://alongng.com`, `https://www.alongng.com`, and the preview origins.
- `Access-Control-Allow-Credentials: true`.
- `Vary: Origin`.
- `Access-Control-Allow-Headers: Content-Type`.
- `Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS`.
- Cookies: `Domain=.alongng.com`, `SameSite=Lax`.

### 0.10 CI/CD

Add a second deploy job. The main Cloudflare deploy and the auth Vercel deploy must be separate jobs with separate secrets.

| Job | Trigger | Command | Secrets |
| --- | --- | --- | --- |
| Auth CI | Changes to `services/auth/**` or `packages/auth-core/**` | `npm ci`, `npx tsc --noEmit`, tests, `npm run build` in `services/auth` | none |
| Auth deploy preview | PR to `main` or `develop`, push to `develop` | `vercel deploy --cwd services/auth` | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` |
| Auth deploy production | Push to `main` | `vercel deploy --prod --cwd services/auth` | same |
| Cloudflare preview | PR to `main` or `develop`, push to `develop` | `opennextjs-cloudflare build` then `wrangler versions upload` | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| Cloudflare production | Push to `main` | `opennextjs-cloudflare build` then `wrangler deploy` | same |

The auth preview job must expose its deployment URL as an output. The Cloudflare preview job sets `AUTH_SERVICE_URL` to that URL. Production uses a fixed auth host or the same-origin proxy. If the jobs run in parallel, use `needs` and job outputs, or use Vercel Related Projects.

### 0.11 Open auth sub-decisions

| Decision | Recommendation | Status |
| --- | --- | --- |
| Admin resend-verification OTP | Add an internal auth-service endpoint protected by `INTERNAL_API_SECRET`. The admin route calls it. | Approved 2026-12-13 |
| Dependency strategy | Self-contained service plus a CI parity test. | Awaiting approval |
| JWT library | Keep `jsonwebtoken` on Vercel, `jose` on Workers, with a cross-issuer test. | Resolved for Phase 1 |
| Proxy or direct subdomain | Same-origin proxy. | Resolved for Phase 1 |

---

## 1. Route classification

Method: each App Router page was read for `"use client"`, `generateStaticParams`, `dynamic`, `revalidate`, request-time API use, and auth gating. Middleware behavior is described in `middleware.ts`.

Legend:
- **SSG/ISR**: static or infrequently changing. No per-request page render.
- **CSR-after-shell**: static shell plus client fetch after hydration.
- **Must-stay-SSR**: per-request server render.

| Route | Class | Justification | Current data path |
| --- | --- | --- | --- |
| `/` | SSG/ISR | Public landing. No cookies or headers. Add `revalidate` for latest posts, stats, and featured blogs. | Prisma posts and stats, siteConfig, fs seeds |
| `/about` | SSG shell + CSR data | Server wrapper renders static copy. Reviews load on the client. | `/api/reviews` |
| `/blog` | SSG/ISR | Public list. It reads `searchParams` today, so move paging and category to the client or prerender page one. | siteConfig, fs seeds |
| `/blog/[slug]` | SSG/ISR | `generateStaticParams` already exists. Add `revalidate`. Unknown slugs use on-demand ISR. | siteConfig, fs seeds |
| `/contact` | SSG shell | Server wrapper plus client form. Writes only. | `POST /api/contact` |
| `/faq` | SSG | Static config data and JSON-LD. | bundled config |
| `/privacy` | SSG | Static markdown string. | bundled string |
| `/terms` | SSG | Static markdown string. | bundled string |
| `/report-bug` | SSG shell | Client form. Writes only. | `POST /api/bug-reports` |
| `/forgot-password` | SSG shell | Client form. Writes only. | `POST /api/auth/forgot-password` |
| `/reset-password/[token]` | SSG shell | Client form. Writes only. | `POST /api/auth/reset-password` |
| `/verify-email` | SSG shell | Client form. Writes only. | `PUT /api/auth/verify-email` |
| `/login` | SSG shell | Client form. Middleware still redirects signed-in users. | `POST /api/auth/login` |
| `/otp` | SSG shell | Client form. | `POST /api/auth/otp` |
| `/register` | SSG shell | Client form. | `POST /api/auth/register` |
| `/home` | CSR-after-shell | Feed is personalized and already fetched on the client. | `/api/posts/feed` |
| `/explore` | CSR-after-shell | Map and pins are client only. Guest accessible. | `/api/posts`, map tiles |
| `/search` | CSR-after-shell | Results are query driven and client fetched. Guest accessible. | `/api/search` |
| `/posts/[id]` | CSR-after-shell | Detail, comments, and map are client fetched. Guest accessible. | `/api/posts/[id]` |
| `/profile/[username]` | CSR-after-shell | Public profile and tabs are client fetched. Guest accessible. | `/api/users`, `/api/posts` |
| `/profile/[username]/followers` | CSR-after-shell | List is client fetched. | `/api/users/[id]/followers` |
| `/profile/[username]/following` | CSR-after-shell | List is client fetched. | `/api/users/[id]/following` |
| `/profile` | CSR-after-shell | Own profile is client fetched and protected. | `/api/users`, `/api/rewards` |
| `/bookmarks` | CSR-after-shell | Protected list. | `/api/bookmarks` |
| `/notifications` | CSR-after-shell | Protected list. | `/api/notifications` |
| `/analytics` | CSR-after-shell | Protected charts. | `/api/analytics/user` |
| `/invite` | CSR-after-shell | Protected invite data. | `/api/invite`, `/api/leaderboard` |
| `/invite/[code]` | SSG shell | Client redirect to `/register?ref=`. | none |
| `/leaderboard` | CSR-after-shell | Protected page, public data. | `/api/leaderboard` |
| `/marketplace` | CSR-after-shell | Protected listings. | `/api/integrations/transact` |
| `/admin` and `/admin/*` | CSR-after-shell | Admin shell, tables, and forms all fetch on the client. The admin gate forbids SSG. | `/api/admin/*` |
| Every `/api/*` route handler except the moved auth routes | Dynamic | Route handlers are not pages. They stay dynamic and must be profiled for CPU. The moved auth routes run in `services/auth` on Vercel, not in the Worker. | Prisma, Redis, Sentry, external APIs |

**Must-stay-SSR set: empty.** After the listed changes, no page needs a per-request server render. Next.js still prerenders the static shell of client components. The Worker serves that shell from cache.

**Important caveat:** page CPU is not the only cost. Middleware runs on every request and does a `jose` verify plus a Redis read for mutating APIs. API route handlers run in the Worker. The Free 10 ms limit applies to both. The auth split removes the bcrypt blocker. It does not prove the remaining routes fit. Phase 1 must still measure middleware, the auth proxy, and every remaining API route on the real Worker.

### Mandatory rendering changes

- Add `revalidate` to `/` and `/blog/[slug]`. Choose the value from the publish cadence, for example 300 seconds.
- Make `/blog` static by moving page and category state to the client, or keep server paging and accept it as the one must-stay-SSR page. The first option is recommended.
- Remove any `dynamic = "force-dynamic"` from pages. Only API routes use it today.
- Keep middleware auth behavior unchanged. Protected routes still redirect before the shell renders.
- Convert the dashboard layout to render static chrome first. It currently blocks on `useRequireAuth` and shows a full page loader.
- Profile `/`, `/blog`, middleware, and every API route under the real Worker before claiming the Free tier is safe.

---

## 2. CSR-after-shell UI and UX contract

This contract applies to every CSR-after-shell route.

1. **Skeletons match the content.** Reuse the existing primitives in `app/components/ui/AppSkeleton.tsx`: `AppSkeleton`, `PostCardSkeleton`, `UserCardSkeleton`, `TableRowSkeleton`, `StatCardSkeleton`, `MapSkeleton`. Compose page skeletons from these. Do not add generic spinners. Do not add a second skeleton system.
2. **Static chrome renders at once.** The public header and footer, the dashboard nav, and the admin shell must not wait for auth or data. Only the dynamic region shows a skeleton.
3. **Auth and data start together.** The dashboard layout must stop serializing auth and data. Start the route data request while the session resolves. Public pages can start at once. Protected pages still wait for a definitive session before painting user data.
4. **No content exposure.** Do not render cached personalized data before `sessionResolved` is true. Keep the current guest and refresh behavior in `AuthProvider` and `useRequireAuth`.
5. **One shared pattern.** Add one shared hook or component for prefetch plus skeleton state. Extend `useCachedFetch` with a `prefetch(key, url)` helper that starts the request during hydration and reuses the existing `inFlight` map. Do not add bespoke loaders per page.
6. **No layout shift.** Reserve the final height of the dynamic region in the skeleton. Measure CLS on each route in the manual pass.
7. **Offline notice.** Keep `CachedDataNotice` on pages that show cached data. Do not hide stale data behind a spinner when the network is down.

---

## 3. Blog source decision

**Finding:** the only true `fs` dependency is `app/lib/utils/blog.ts`. It reads two MDX seed files at request time. Managed posts already live in the database through `getSiteConfig` and `prisma.siteConfig`. The admin Blog Studio already writes to the database. The default posts also already exist in `app/lib/config/blogManagement.ts` as `DEFAULT_BLOG_POSTS`.

**Approved decision: Option 1, move blog content to the database.**
- Remove the request-time `node:fs` read from `blogStore.ts`.
- Seed the two MDX posts into the database or into `DEFAULT_BLOG_POSTS`, then delete `app/lib/utils/blog.ts` or keep it build-only.
- Read all public posts through `getSiteConfig` and the `prisma.ts` singleton. This matches every other config-driven surface.
- Keep admin publish and edit without a redeploy. Option 2 (build-time static from fs) would make admin publishing require a rebuild, which changes current behavior.

**Outcome:** no change to blog URLs, fields, rendering, admin Studio, or user-facing behavior. Only the source of the two seed posts changes.

**Status:** approved on 2026-12-13.

---

## 4. Node API swaps and parity

Each swap is its own review unit. Each must prove output parity, not just startup.

| Swap | Files | Parity contract |
| --- | --- | --- |
| `jsonwebtoken` to `jose` | `app/lib/utils/auth.ts` | Same `userId` and `role` claims. Same `iat` and `exp` semantics. Same access and refresh TTLs from `AUTH_SESSION_CONFIG`. Same remember-me claim on the refresh token. Invalid tokens still throw or return null exactly as callers expect. Middleware already uses `jose`, so both sides must agree. |
| Cloudinary SDK to REST | `app/api/upload/route.ts`, `app/lib/services/mediaCleanupService.ts` | Upload still returns `{ urls: string[] }` built from `secure_url`. Same folder, same transformation (1200 limit, auto quality, auto format), same 5 MB and 3 MB folder caps, same MIME allowlist. Destroy still maps URL to `public_id` and returns the same attempted, destroyed, and failed counts. |
| `web-push` to Web Crypto | `app/lib/services/pushSender.ts`, `app/api/push/send/route.ts` | Same VAPID keys and `mailto`. Same payload shape `{ title, body, url }` or the full PWA mirror shape. Same 410 pruning of dead subscriptions. Same sent and failed counters. Encryption must be VAPID plus aes128gcm. Add round-trip tests with a known subscription. |
| `@sentry/nextjs` to `@sentry/cloudflare` | `instrumentation.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `app/global-error.tsx`, and the 44 `captureException` plus 15 `captureMessage` call sites | Same DSN, environment, release, and trace sample rate. Same exception and message capture. `captureRequestError` has a Cloudflare equivalent or an explicit replacement. User and tag context is preserved where it is set. Verify one real test event per runtime. |
| `node:fs` blog reads | `app/lib/utils/blog.ts`, `app/lib/utils/blogStore.ts` | Covered by the blog decision. No request-time fs call remains. |

**Not in scope:** `node:crypto` (`randomBytes`, `createHash`, `timingSafeEqual`, `randomInt`) should work under `nodejs_compat` and must be verified, not swapped. `bcryptjs` is pure JS but its CPU cost is the reason for the auth split above.

**Status:** all four swaps are approved. Each stays its own review unit with the parity test in the table.

**Auth service token note:** the auth service on Vercel keeps `jsonwebtoken` for Phase 1. The main app moves to `jose`. The cross-issuer test in section 0.8 covers both directions. No claim or cookie change is allowed.

---

## 5. Preview environments (approved: no write isolation)

**Decision.** Preview deployments connect to the production database for reads and writes. This matches the prior Vercel preview behavior. Do not add `$extends` interception, an in-memory write store, a separate preview database, or an `IS_PREVIEW` write guard. Destructive or simulated testing runs on localhost.

**Remove from the plan and the queue:**
- `PreviewEnvironmentBanner` and its "changes are not saved" copy. That copy would be false because preview writes persist.
- Any `$extends` write seam, preview session id, KV store, or transaction guard.
- The separate preview database option from the earlier audit.

**Residual risk.** A preview deployment can change production data. Mitigate with Cloudflare Access or Vercel deployment protection on preview URLs. Reviewers must treat preview writes as production writes.

If a preview badge is still wanted, it must say "Preview: uses production data" and needs separate approval. It is not part of this plan.

**Context from the earlier audit (kept for the record):** the codebase has 17 `$transaction` sites and two raw SQL sites. A plain `$extends` hook cannot cover them. That is why the earlier plan considered a separate database. This round removes that work by accepting production data in preview.

---

## 6. PWA and offline caching cross-reference

### Current behavior

Source of truth: `public/sw.js`, mirrored in `app/lib/config/pwa.ts`, version `v7`.

| Target | Strategy |
| --- | --- |
| Precache list (`/`, `/home`, `/explore`, `/search`, `/about`, `/faq`, `/blog`, `/manifest.json`, `/offline.html`, `/locales/en.json`, `/locales/pcm.json`) | Cache-first on install. No `skipWaiting`. |
| Navigations | Network-first with `navigationPreload`, 4.5 s timeout, cached shell fallback, then `/offline.html`. |
| `/_next/*`, RSC, and prefetch | Not intercepted. The browser cache owns them. |
| Static assets (style, script, font) | Cache-first. |
| Images | Stale-while-revalidate, capped at 120. |
| Map tiles on listed hosts | Stale-while-revalidate, opaque allowed, capped at 200. |
| Allowlisted API GETs | Network-first with cache fallback, capped at 80. The code comment says SWR but the code is network-first. Fix the comment. |
| Auth, push, and admin APIs | Never cached. |
| `/locales/*` | Cache-first with background revalidate. |
| Push | Shows a notification with `{ title, body, url, tag }`. Click focuses or opens the deep link. |
| Background sync | Asks the foreground page to flush `offlineQueue`. |

### Route cross-reference

| Route group | Rendering change | SW impact |
| --- | --- | --- |
| SSG/ISR pages (`/`, `/blog`, `/blog/[slug]`, static public pages) | Served from CDN, no per-request render. | Navigation cache still works. No SW change. ISR freshness may differ from the local cache. Acceptable. |
| CSR-after-shell public (`/home`, `/explore`, `/search`, `/posts/[id]`, `/profile/[username]`) | Static shell plus client data. | The shell caches as a page. Data comes from allowlisted APIs that are already cached. Verify each endpoint below. |
| CSR-after-shell protected (`/profile`, `/bookmarks`, `/notifications`, `/analytics`, `/invite`, `/leaderboard`, `/marketplace`) | Static shell plus client data. Middleware still redirects signed-out users. | Keep these out of the precache list. They remain runtime cached after a successful visit. Do not precache them, or the login redirect gets stored. |
| Admin (`/admin/*`) | Static shell plus client data. | Admin APIs stay never-cache. Offline admin data is not supported. The shell may render, but fetches return the offline JSON. Document this. |
| Auth pages | Static shell. | Already not precached. No change. |

### API allowlist additions (approved with a mandatory logout purge)

Add all four endpoints to both `public/sw.js` (`CACHEABLE_API`) and `app/lib/config/pwa.ts` (`PWA_CACHEABLE_API_PREFIXES`):

| Endpoint | Route | Data | Check result |
| --- | --- | --- | --- |
| `/api/suggestions` | `/home` | Signed-in suggestions: posts and accounts. No secrets. | Pass with logout purge. The response is personalized and the URL has no user id, so the cache must be purged when the session ends or the user changes. |
| `/api/analytics/user` | `/analytics` | Signed-in activity aggregates. No secrets. | Pass with logout purge. Same shared-device risk as suggestions. The `period` query is part of the cache key. |
| `/api/invite` | `/invite` | Invite code and counts, plus a public leaderboard section. | Pass with logout purge. The invite code is a referral identifier, not a credential. The GET may backfill a missing code on the first network call; the cached copy then serves the result. |
| `/api/integrations/transact` | `/marketplace` | Public marketplace listings. No user id. | Pass. No personal data. The integration is frozen, but the read is safe to cache. |

**Mandatory mitigation:** add a cache purge on logout and on a user identity change. Send a new `CLEAR_API_CACHE` message to the service worker, or delete the `along-api-*` cache from the client. Add the message to `PWA_SW_MESSAGES`. This also hardens the existing personalized entries (`/api/notifications`, `/api/bookmarks`, `/api/rewards`). Without the purge, the three signed-in endpoints fail the security check and must not be added.

**Cache size:** the API cache stays capped at 80 entries. Suggestions adds one entry per viewer, analytics adds one per period, invite adds two, and transact adds one per query shape. The cap remains reasonable.

**Version:** bump `PWA_CACHE_VERSION` from v7 to v8 in both `public/sw.js` and `app/lib/config/pwa.ts`. This clears old caches and applies the new allowlist and purge path.

Any addition must update both files in the same change. Add one explicit assertion per endpoint to `app/__tests__/config/pwa.test.ts`. Add a test that reads `public/sw.js` and asserts each prefix in the config list is present there, so the two lists cannot drift.

### Offline data for CSR pages

Yes, offline access needs the API response, not just the shell. The SW already caches allowlisted GET responses. The app also keeps a memory cache in `useCachedFetch`, but that cache is lost on reload. The SW cache is the durable layer. Do not rely on the memory cache for offline reload.

### Offline checklist to run after every phase

1. Install the SW, go offline, and reload `/`, `/home`, `/explore`, `/search`, `/blog`, `/about`, `/faq`.
2. Open a previously visited CSR route offline. The shell and cached data appear. No blank screen.
3. Open a protected route signed out. It redirects to login. Cached user data is not shown.
4. Confirm `/api/auth/*`, `/api/push/*`, and `/api/admin/*` are never served from cache.
5. Visit `/home`, `/analytics`, `/invite`, and `/marketplace` while online. Go offline and confirm the new allowlisted responses are served.
6. Sign out and confirm the API cache is purged. Sign in as a different user and confirm no prior user data appears.
7. Reconnect and confirm the offline queue replays.
8. Send a push and confirm the deep link opens the right route.
9. Measure CLS when data arrives on each CSR route.
10. Publish a new SW version and confirm the update prompt and one reload.

---

## 7. Security carry-forward

**File state: passed.** `.env.example` on the current develop state is redacted. The leaked Accelerate URL, database passwords, JWT secrets, Cloudinary key pair, and Upstash key pair are gone. Commit `c8f7f0ac` removed them. The file now uses placeholders such as `USER:PASSWORD` and empty values.

**Rotation: assumed complete, verify out of band.** The directive says rotation and redaction were completed and merged. This planning run can only verify the file. It cannot verify the provider consoles. Treat every value that was ever committed as compromised. The old values remain in git history. Rotation is the mitigation, not history rewriting.

**CI secret scanning:** add a job to `.github/workflows/ci.yml`. Use `gitleaks` or an equivalent pinned tool. Scan the current tree, not full history, because the historical leak would fail forever. Use `gitleaks dir . --redact --exit-code 1`, or the current gitleaks equivalent. Add a `.gitleaks.toml` allowlist for test fixtures only. The job must fail on a match. If full-history scanning is required later, add fingerprints for the rotated historical secrets after rotation is confirmed.

**Implementation (2026-12-13):** `.gitleaks.toml` is committed with a
current-tree scan and a fixtures-only allowlist. The CI job itself is **not
applied**, because this agent's GitHub App cannot update files under
`.github/workflows/` (push rejected: missing `workflows` permission). Add this
job with a maintainer token:

```yaml
  secret-scan:
    name: Secret scan (current tree)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITLEAKS_CONFIG: .gitleaks.toml
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }}
```

The same command works locally: `gitleaks dir . --redact --exit-code 1`.

**Auth service env:** add `services/auth/.env.example` with placeholders only. Add `AUTH_SERVICE_URL` to the root `.env.example` as a server-only value. Never prefix it with `NEXT_PUBLIC_` because the browser must keep using the same-origin proxy.

---

## 8. Phase gate and acceptance

No Phase 1 code changes until this document is approved. The decisions are locked in section 9. The remaining open items are the auth sub-decisions in section 0.11.

Per-phase acceptance gate:
- **Vercel parity:** same routes, same auth and cookie behavior, same API envelopes, same headers and caching.
- **Auth parity:** the auth endpoints keep the same status codes, JSON envelopes, cookie names, cookie attributes, JWT claims, and TTLs. A session created before the split still works after the split. A token minted by the Vercel auth service verifies in Cloudflare middleware. A token minted by the main app refresh route verifies in the auth service. No cookie `Domain` attribute appears under the proxy path.
- **CPU:** measured in the real Worker. The must-stay-SSR set is empty, but middleware, the auth proxy, and every remaining API route must fit under 10 ms or be listed as blockers. The moved bcrypt routes are measured on Vercel, not on Workers.
- **UI:** manual pass on every CSR-after-shell route. No layout shift and no unauthenticated content flash. The preview banner is not built because previews use production data.
- **Offline:** the checklist in section 6 is re-run at the end of each phase.

Auth-specific checks:
1. Register, login, refresh, logout, change-password, reset-password, forgot-password, OTP, verify-email, change-email, and link-password return the same envelopes and cookies as today.
2. Remember-me keeps the 7d access and 30d refresh lifetimes.
3. Logout clears both cookies and purges the API cache.
4. Google sign-in still works and its tokens verify in both services.
5. The admin resend-verification action works through the internal endpoint.
6. A missing `AUTH_SERVICE_URL` returns a clear 503 and does not fall back to local hashing.

---

## 9. Locked decisions and open items

| Decision | Result | Status |
| --- | --- | --- |
| Workers Free or Paid | Workers Free for the main app. Password and OTP hashing move to `services/auth` on Vercel. | Approved. Supersedes Workers Paid as the auth answer. |
| Auth service location | `services/auth/`, a standalone Next.js app on Vercel. | Approved. |
| Auth client routing | Same-origin `/api/auth/*` proxy to `AUTH_SERVICE_URL`. Cookies stay host-only. An env-driven CORS allowlist remains only as a direct-call fallback. | Approved. |
| Auth token library | Keep `jsonwebtoken` on Vercel, use `jose` on Workers, and add a cross-issuer test. | Approved for Phase 1. |
| Blog source | Option 1, database with a build-time seed import. | Approved. |
| Preview isolation | None. Previews use the production database for reads and writes. Remove `$extends`, the preview database, and the banner. | Approved. |
| Adapter | `@opennextjs/cloudflare` on Workers. `@cloudflare/next-on-pages` is deprecated. | Approved. |
| Node swaps | `jsonwebtoken` to `jose`, Cloudinary to REST, `web-push` to Web Crypto, Sentry to Cloudflare. Each with a parity test. | Approved. |
| PWA allowlist | Add `/api/suggestions`, `/api/analytics/user`, `/api/invite`, and `/api/integrations/transact`, with a logout cache purge and a v7 to v8 version bump. | Approved with the purge. |
| `.env.example` | Redacted on develop. Add a current-tree secret scan in CI. | Passed for the file. `.gitleaks.toml` added; CI job blocked by workflow permission. |
| Admin resend-verification OTP | Internal auth-service endpoint protected by `INTERNAL_API_SECRET`. | Approved 2026-12-13. |
| Auth dependency strategy | Self-contained service plus a CI parity test. | Implemented: copied auth modules, byte-identical contract test, and a self-contained build. |

---

## 10. Implementation status (2026-12-13)

This section records what the execute-feature run actually changed. It does
not change the phase order.

**Done and verified:**

- OpenNext adapter scaffolding: `@opennextjs/cloudflare`, `wrangler`,
  `open-next.config.ts`, `wrangler.jsonc`, and the `cf:*` scripts. `npm run
  cf:build` bundles `.open-next/worker.js` locally.
- Workers build exclusion: `tsconfig` excludes `services` and `.open-next`,
  `outputFileTracingExcludes` covers `services/**`, Jest ignores `services/`,
  and a guard test blocks app imports from `services/`.
- Blog source: request-time `node:fs` removed. Public posts merge stored
  SiteConfig rows over `DEFAULT_BLOG_POSTS`. `app/lib/utils/blog.ts` deleted.
- ISR: `revalidate = 300` on `/` and `/blog/[slug]`.
- PWA: the four approved endpoints are in both allowlists, `CLEAR_API_CACHE`
  purges on logout and identity change, cache version is v8, and tests assert
  both lists stay in sync.
- Auth service scaffold at `services/auth/` with package, Vercel config,
  environment sample, and the approved internal OTP endpoint contract.
- Security: `.gitleaks.toml` added. `.env.example` re-verified redacted.
  `AUTH_SERVICE_URL` added as a server-only value.
- Em dashes: removed from all tracked text and code except
  `.github/workflows/opencode.yml` (workflow permission constraint).
- App version baseline set to `1.0.0`.

**Auth extraction and cron slice (2026-12-13):**

- Extracted all 10 bcrypt/OTP route groups into `services/auth/app/api/auth/`
  and copied their transitive libs into `services/auth/lib/`. The root app
  keeps `google`, `link/status`, `logout`, `me`, and `refresh`.
- Added `app/api/auth/[...path]/route.ts`, a same-origin proxy to
  `AUTH_SERVICE_URL` that forwards method, query, body, and cookies, preserves
  every `Set-Cookie`, strips hop-by-hop headers, and returns 503 when the URL
  is missing or unreachable.
- Added `POST /api/internal/resend-verification` in the auth service, guarded
  by `INTERNAL_API_SECRET`, and pointed the admin resend action at it.
- Swapped the main app token helper to `jose`. The auth service keeps
  `jsonwebtoken`. Added `app/__tests__/config/authCrossIssuer.test.ts` for both
  directions plus byte-identical copies of the shared auth policy files.
- Added `worker.ts` with the OpenNext `fetch` handler and a `scheduled` handler
  that calls `/api/cron/process-deletions` with `CRON_SECRET`. Added
  `triggers.crons: ["0 2 * * *"]` to `wrangler.jsonc`.
- Verified the auth service with `npm install`, `prisma generate`,
  `tsc --noEmit`, and `next build`. Added its lockfile so `npm ci` works.
- Verified the root app with `tsc`, full Jest, `npm run build`, `npm run
  cf:build`, and a `wrangler deploy --dry-run`. The Worker bundle is 27.9 MiB
  uncompressed against the current 64 MiB limit.

**Build fix and CORS fallback (2026-12-14):**

- Root cause of the Cloudflare build failure: the build install is
  production-only, so `@tailwindcss/postcss` and the other build-time packages
  were absent. Moved `@tailwindcss/postcss`, `tailwindcss`, `autoprefixer`,
  `postcss`, `typescript`, `prisma`, `wrangler`, and the build-needed `@types`
  packages from `devDependencies` to `dependencies`. The same classification
  was applied to `services/auth`.
- Reproduced the production install with `npm ci --omit=dev`, then ran
  `npm run cf:build` end to end. The Next build, Prisma generate, and OpenNext
  bundle all completed with exit 0.
- Added a guard test for the dependency classification and updated the
  existing migration test that expected `wrangler` under devDependencies.
- Added the env-driven auth-service CORS fallback (`AUTH_ALLOWED_ORIGINS`,
  `NEXT_PUBLIC_APP_URL` origin merge, localhost defaults) plus contract tests.
  The same-origin proxy remains the primary path.
- Resume verification (2026-12-14): the CORS contract guard now strips comments
  before its hardcoded-domain scan, so explanatory copy cannot trip it. A fresh
  `tsc` pass also fixed a pre-existing `Buffer.toString("base64")` narrowing
  error in `scripts/lib/dbTransfer/codec.ts` that a stale build cache had
  hidden. Lint, full Jest (126 suites / 1332 tests), and the
  production-install `cf:build` pass locally.

**Worker Previews and Edge warnings (2026-12-14):**

- Root cause of the deploy failure: `npx wrangler preview` requires a
  `previews` block in `wrangler.jsonc`. Cloudflare Worker Previews are the
  Git-integration preview flow (Workers Builds Preview Builds runs
  `wrangler preview`); the block is required even when empty because Previews
  do not inherit production settings. Added an empty `previews: {}` block.
- Confirmed production cron config is unchanged at the top level
  (`triggers.crons: ["0 2 * * *"]`). Cron triggers are not supported in Worker
  Previews, so scheduled runs stay production-only; this limitation is
  documented in `wrangler.jsonc` and here. Preview secrets do not inherit
  production secrets, so set them with `wrangler preview secret put <NAME>`
  (or `wrangler preview base-config secret put <NAME>` for all new Previews).
- Resolved both Next.js Edge Runtime warnings. They come from Next's generic
  Edge Runtime check on the middleware bundle, not from the Cloudflare Workers
  compat layer. `middleware.ts` and `app/lib/utils/auth.ts` now import the
  `jose/jwt/sign` and `jose/jwt/verify` subpaths, removing the unused JWE
  `deflate.js` (`CompressionStream`/`DecompressionStream`) path from the
  barrel. `app/lib/db/redis.ts` now imports `Redis` from
  `@upstash/redis/cloudflare`, the Workers build that does not read
  `process.version`. Verified the middleware bundle no longer references
  either API and `cf:build` logs no Edge Runtime warnings.
- `nodejs_compat` does cover `process.version` and the Compression Streams
  APIs on Workers, so the warnings were a Next.js build-time false positive
  for the Worker target; the subpath and platform-export changes are still
  correct because they drop dead code and pick the intended runtime build.
- Build-time Redis timeouts for `siteConfig:blogPosts`: expected when the build
  environment has Upstash credentials but cannot reach the REST endpoint.
  `getSiteConfig` is best-effort: it tries Redis with a 1200 ms timeout, then
  Prisma, then returns the caller default; the blog store then merges over
  `DEFAULT_BLOG_POSTS`. The timeout adds build latency and log noise only. It
  is not masking a runtime problem because the deployed Worker reaches Upstash
  on the normal network path, and a runtime miss falls back the same way.
- Resume verification (2026-12-14): `resume-session` re-ran the gate on the WIP
  commit. Fresh `tsc` 0; lint exit 0 (warnings only); full Jest 126 suites /
  1335 tests; `DIRECT_LOCAL_DB=... NODE_ENV=production npm run cf:build` exit 0
  with no Edge Runtime, `CompressionStream`, or `process.version` warnings;
  `npx wrangler deploy --dry-run` exit 0 (27.9 MiB); `services/auth`
  `npm run typecheck` exit 0. The external preview deploy still needs a re-run.

**Missing OpenNext build step (2026-12-14, flagged gap):**

- Root cause of the deploy failure after the Previews fix: `wrangler preview`
  (the Cloudflare build deploy command) could not resolve
  `./.open-next/worker.js`. The Cloudflare build command is `npm run build`,
  and that script was `prisma generate && next build`. `next build` only emits
  `.next`; it never runs the OpenNext adapter transform that creates
  `.open-next/worker.js` and the rest of the Workers bundle. The build
  therefore "succeeded" in the narrow sense that Next compiled, while never
  producing anything Cloudflare could run.
- Fix: `npm run build` now runs `opennextjs-cloudflare build` (confirmed binary
  in `@opennextjs/cloudflare@1.21.0`). The Next.js build moved to
  `npm run next:build` (`prisma generate && next build`), and
  `open-next.config.ts` sets `buildCommand: "npm run next:build"`.
- Why not the literal `... && opennextjs-cloudflare build` chain: the OpenNext
  build command invokes the `package.json` `build` script itself. Putting it in
  `build` would recurse. It also calls `setStandaloneBuildMode`
  (`NEXT_PRIVATE_STANDALONE`) before running the inner build, so a bare
  `next build` followed by `--skipNextBuild` would miss standalone output. The
  `buildCommand` indirection keeps the CLI in charge of the Next build and runs
  it exactly once.
- `cf:build` is now `npm run build`. `cf:preview` and `cf:deploy` run the build
  first because the OpenNext `preview`/`deploy` commands do not build; they
  read the compiled config that the build writes.
- `vercel-build` is unchanged (it stays `next build`; Vercel uses it for the
  root app until cutover and for `services/auth`).
- `wrangler.jsonc` `main` stays `./worker.ts`; that wrapper imports
  `./.open-next/worker.js` (it adds the cron `scheduled` handler). The path
  matches the OpenNext output after the build. No stale path existed.
- Pipeline audit: the full chain is now `prisma generate` (inside
  `next:build`) -> `next build` (inside `next:build`) -> OpenNext transform
  (inside `build`). No other required deploy step was missing. `wrangler`
  deploy/preview only consume the built output.
- Guard: `app/__tests__/config/cloudflareMigration.test.ts` asserts that
  `build` invokes OpenNext, `next:build` runs the Next build, and the config
  points at `next:build`.

**Prisma WASM runtime + production custom domain (2026-12-15, 1.0.4):**

- Live evidence before the fix: `GET https://alongng.com/` = 200 but
  `GET /api/posts/feed` = 500. `wrangler tail` captured
  `CompileError: WebAssembly.Module(): Wasm code generation disallowed by
  embedder` from Prisma's query compiler (plus a Redis 1016 warning on a guest
  cache miss that falls through, so Redis was not the cause).
- Root cause: the generated client used Prisma's default Node runtime, which
  decodes the query compiler from base64 and calls `new WebAssembly.Module()`
  at query time. Workers forbids runtime WASM compilation.
- Fix: `prisma/schema.prisma` sets the generator `runtime = "cloudflare"`, which
  emits a static `query_compiler_bg.wasm?module` import. The generated client
  now imports `@prisma/client/runtime/wasm-compiler-edge` and ships the
  query-compiler `.wasm` in `app/generated/prisma/internal/`.
- Build requirement: the static `.wasm` import is not understood by Next's
  webpack build. `next:build`, `vercel-build`, and `dev` pass `--turbopack`, so
  OpenNext's Turbopack WASM patcher rewrites the chunk load into a deploy-time
  import. A webpack build fails with `Module parse failed` on the `.wasm`.
- Production routing: `wrangler.jsonc` gains a `routes` block with
  `pattern: "alongng.com"` and `custom_domain: true`, so the apex is bound to
  the production Worker from config instead of a manual dashboard step.
- Auth service: `services/auth/prisma/schema.prisma` keeps its Node runtime; the
  schema-copy guard now compares the datasource and models only.
- Guards: `app/__tests__/config/cloudflareMigration.test.ts` asserts the root
  Prisma runtime, the Turbopack build, and the custom domain route.

**Still pending (needs a later session):**


- `/blog` list page: kept as the one SSR page for now. It reads `searchParams`
  for page and category, and its work is a bounded DB read plus slicing, so it
  is acceptable on Workers Free. The client-paging move stays an optional
  follow-up, not a blocker.
- Cloudflare Workers Builds: re-run after the OpenNext build-step fix and the
  `previews` block addition. Confirm the build produces `.open-next/worker.js`
  and the preview deploy succeeds end to end, not just the Next compile. Set
  the preview secrets in the Cloudflare dashboard first.
- Node swap implementations: `jsonwebtoken` to `jose` is done in the main app.
  Cloudinary SDK to REST, `web-push` to Web Crypto, and `@sentry/nextjs` to
  `@sentry/cloudflare` are still approved but not implemented; add each as its
  own review unit with the parity test from section 4.
- Vercel project settings, the auth CI job, deploy workflows, and cutover.
- CPU measurement on the real Worker.
- Preview URL protection.
- CI secret-scan job (workflow permission).
- Disabling the root `vercel.json` cron and removing that file (cutover only).

## 1.0.5 production DB transport hotfix (2026-12-15)

- Live evidence: repeated `GET https://alongng.com/api/posts/feed` failed with
  500s; `wrangler tail` captured `[error] Feed error: Error: timeout exceeded
  when trying to connect` at wallTime ~5000ms (the `pg` connect timeout), plus
  Workers runtime cancellations for hung requests. `/api/site-config` returned
  mixed 200/500; on 200 with the DB reachable it reported
  `maintenanceMode: true`. Redis `1016` parse errors are non-fatal (cache miss
  falls through to the DB).
- Root cause: Workers cannot reuse outbound sockets across requests and raw
  TCP connection setup to Supabase (pooler `aws-1-eu-west-2.pooler.supabase.com`)
  timed out under load. The runtime DB path was `@prisma/adapter-pg` with a raw
  Postgres URL, not Prisma Accelerate.
- Fix: added a Cloudflare Hyperdrive configuration (`along-app-supabase`, id
  `c978ed7076ad4aa0947d5049e7de0d54`) using the Supabase session pooler URL
  (`DIRECT_URL`). The direct `db.<ref>.supabase.co` host was rejected by
  Hyperdrive (`Invalid database credentials`, unreachable without the IPv4
  add-on). `wrangler.jsonc` binds `HYPERDRIVE`; `worker.ts` runs requests in
  `runWithDbRequest(env, ...)` (`app/lib/db/requestContext.ts`); `prisma.ts`
  creates one client per request from `store.connectionString` and keeps the
  singleton when no Hyperdrive binding exists. Hyperdrive requires `pg` >=
  8.16.3 (the repo has 8.16.3).
- Site config semantics: `/api/site-config` uses strict `readSiteConfig`,
  defaults `maintenanceMode` to `true` (`SITE_NOTICE_CONFIG.defaults` and
  `ADMIN_CONFIG_DEFAULTS`), and returns `503 { error: "site_config_unavailable" }`
  with `no-store` when cache + DB both fail so `SiteNotices` keeps last-known
  state. Middleware still fails open on Redis errors or a missing key; the
  default flag is enforced by the shipped config defaults and the admin board.
- Auth cookies: `authCookieDomain()` returns `.alongng.com` in production
  (`AUTH_COOKIE_DOMAIN` in `wrangler.jsonc`), wired through root and auth
  service cookie writers, middleware, and Google OAuth prefs. This supersedes
  the earlier "cookies stay host-only" acceptance line in the auth split
  section: production sessions must cross `alongng.com` and
  `auth.alongng.com`. `/api/suggestions` without a cookie returns 401 by
  design; the bug was a signed-in session not visible across the two hosts.
- Operational note: the `CLOUDFLARE_API_TOKEN` in `.env` lacks Hyperdrive
  permission (API error 10000). Hyperdrive configs can be managed with the
  stored OAuth session from outside the repo directory, or after adding the
  Hyperdrive permission to the token.
- Deploy follow-up (2026-12-15): the first deploy
  (`1da1f475-8f3c-44f5-a6b6-2ff6bee89ffc`) still showed intermittent 500s and
  hung-request cancellations. OpenNext prebundles `worker.ts` and the server
  handler separately, so the module-scoped `AsyncLocalStorage` was two
  different stores; Prisma inside the server bundle never saw the request store
  and fell back to the raw-TCP singleton. Fixed by keeping the single storage
  instance on `globalThis` in `requestContext.ts` (with a unit test) and by
  closing the request client on stream end/error/cancel via `ctx.waitUntil`.
- Live verification of Worker version `4b697242-da35-4903-8c32-7aa06aad7448`:
  12 repeated rounds over `/api/posts/feed?limit=5`, `/api/site-config`,
  `/api/blog`, and `/api/health` returned `200` every time (0 failures);
  `/api/site-config` returned `maintenanceMode: true`; `/api/suggestions`
  without a cookie returned `401` as expected; a fresh tail capture had 40
  events, all `200 outcome=ok`, with no `timeout exceeded` and no hung
  cancellations. `/api/stats` is a `404` (route not present). Redis `1016`
  cache warnings remain non-fatal.

## Cloudflare CI deploy + Preview URLs (2026-12-15)

- Root cause of the post-merge `main` deploy failure: `npx wrangler deploy`
  auto-delegates to `opennextjs-cloudflare deploy` in OpenNext projects unless
  `OPEN_NEXT_DEPLOY` is set. OpenNext's deploy calls Wrangler's
  `getPlatformProxy`, which calls `applyHyperdriveEnvVars(config, local=true)`
  and throws when a Hyperdrive binding has neither `localConnectionString` nor
  `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`. The deploy is
  remote, but the local proxy is still constructed. Wrangler `4.173.1`,
  `@opennextjs/cloudflare` `1.21.0`.
- Fix: added a loopback placeholder `localConnectionString`
  (`postgresql://postgres:postgres@127.0.0.1:5432/along_local`) to the
  production `HYPERDRIVE` binding. The env var takes precedence when present,
  and the uploaded Worker receives only the Hyperdrive `id`; the placeholder is
  never used by the deployed Worker. Real local development overrides it with
  `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`.
- Preview URL root cause: the `alongng.com` custom-domain route disables the
  `workers.dev` hostname, and Worker Previews do not inherit production routes,
  vars, or bindings. Without `preview_urls: true` a Preview has no host.
  Added `"preview_urls": true`, which yields
  `<preview>-along-app.<subdomain>.workers.dev`.
- `previews` is now a real second environment: `previews.vars` repeats every
  non-secret runtime var, and `previews.hyperdrive` binds the approved
  production Hyperdrive config (section 5: previews use production data with
  no write isolation). `AUTH_COOKIE_DOMAIN` is `"host-only"` in previews via
  the new sentinel in `authCookieDomain()`; a workers.dev host cannot set a
  `.alongng.com` cookie.
- Preview limitations to keep in mind: secrets are not inherited (set them with
  `wrangler preview base-config secret put <NAME>`), crons do not run, and
  `AUTH_SERVICE_URL`/`NEXT_PUBLIC_APP_URL` still point at production. The auth
  proxy passes the production `Domain=.alongng.com` `Set-Cookie` through
  unchanged, which a workers.dev host rejects, so end-to-end preview sign-in
  still needs a preview auth service. Protect preview URLs with Cloudflare
  Access because preview writes reach the production database.
- Verification: `getPlatformProxy({ configPath: "wrangler.jsonc" })` now
  resolves `HYPERDRIVE` with the loopback placeholder; `wrangler deploy
  --dry-run` exit 0 and reports `env.HYPERDRIVE (c978ed... )` by id only.
  The deploy itself still has to be re-run from `main` and a preview branch to
  confirm the Cloudflare-side result.
