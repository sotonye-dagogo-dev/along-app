# Cloudflare Migration Plan

> **Metadata**
> - last-updated-by: plan-feature 2026-12-13 (Sprint 96 continuation)
> - last-verified-against-code: 2026-12-13 (route, blog, PWA, Prisma, and Node audit)
> - staleness-policy: re-verify before Phase 1 and after any route or data-layer change

> **Overview:** Planning only. No application code changed. This document closes the three pre-Phase-1 gaps from the Sprint 96 directive: route classification, the blog source decision, and the PWA caching cross-reference. It also records the Node swap parity work, the preview write-interception gap, and the security gate.

---

## Working assumption and hard caveat

The working assumption is Workers Free with a rendering restructure. Workers Paid stays a fallback. The audit found one hard blocker for Free that is not a rendering problem:

**Password hashing exceeds the Free CPU budget.** `app/lib/utils/security.ts` uses `bcryptjs` with cost 10. The file itself records about 60 ms per hash. The Free plan allows 10 ms CPU per request. Every route that hashes or compares a password will exceed the limit:

- `app/api/auth/register/route.ts`
- `app/api/auth/login/route.ts`
- `app/api/auth/change-password/route.ts`
- `app/api/auth/reset-password/route.ts`
- `app/api/auth/otp/route.ts`
- `app/api/auth/otp/resend/route.ts`
- `app/api/auth/verify-email/route.ts`
- `app/api/auth/change-email/route.ts`

This is a design decision, not a budget tweak. Options:

1. Move password hashing and verification to an external auth service. This changes the auth boundary and needs its own approval.
2. Use Workers Paid.
3. Accept that auth routes fail on Free. This is not acceptable for a live app.

The route restructure below removes SSR page cost. It does not remove this blocker. Phase 1 must not start until this decision is recorded.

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
| Every `/api/*` route handler | Dynamic | Route handlers are not pages. They stay dynamic and must be profiled for CPU. | Prisma, Redis, Sentry, external APIs |

**Must-stay-SSR set: empty.** After the listed changes, no page needs a per-request server render. Next.js still prerenders the static shell of client components. The Worker serves that shell from cache.

**Important caveat:** page CPU is not the only cost. Middleware runs on every request and does a `jose` verify plus a Redis read for mutating APIs. API route handlers run in the Worker. The Free 10 ms limit applies to both. The auth blocker above is the first proof that a zero-SSR page set does not make Free safe by itself.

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

**Recommended decision: Option 1, move blog content to the database.**
- Remove the request-time `node:fs` read from `blogStore.ts`.
- Seed the two MDX posts into the database or into `DEFAULT_BLOG_POSTS`, then delete `app/lib/utils/blog.ts` or keep it build-only.
- Read all public posts through `getSiteConfig` and the `prisma.ts` singleton. This matches every other config-driven surface.
- Keep admin publish and edit without a redeploy. Option 2 (build-time static from fs) would make admin publishing require a rebuild, which changes current behavior.

**Outcome:** no change to blog URLs, fields, rendering, admin Studio, or user-facing behavior. Only the source of the two seed posts changes.

**Approval required:** confirm Option 1 before Phase 1.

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

**Not in scope:** `node:crypto` (`randomBytes`, `createHash`, `timingSafeEqual`, `randomInt`) should work under `nodejs_compat` and must be verified, not swapped. `bcryptjs` is pure JS but its CPU cost is the blocker above.

---

## 5. Preview write-interception verification

**Finding: a plain Prisma `$extends` query hook is not enough.** The codebase has 17 `$transaction` sites and two raw SQL sites:

- Interactive transactions: `accountDeletionService.ts` (3), `comments/route.ts`, `reports/route.ts`, `admin/posts/route.ts`, `admin/bugs/route.ts`, `bug-reports/route.ts`.
- Array transactions: `rewardsService.ts`, `comments/[commentId]/route.ts`, `like/route.ts` (3), `bookmark/route.ts` (2), `follow/route.ts` (2).
- Raw SQL: `searchService.ts` (read) and `bugReportDedupService.ts` (advisory lock inside a transaction).

Prisma query hooks do not run for model calls made on the interactive transaction client `tx`. A preview write that runs inside `$transaction` will reach the real database. Nested writes and `updateMany` with relation filters also need explicit handling in the in-memory store.

**Options:**
1. **Separate preview database (recommended).** Point preview at its own Postgres branch or schema. Reads can still use the real database through a second client if needed. This is the only reliable isolation for transactions and raw SQL. It also avoids modeling every Prisma write shape in memory.
2. **Keep `$extends` for simple writes and hard-block transaction paths.** In preview, detect `$transaction`, `$queryRaw`, and `$executeRaw` and return a clear "not available in preview" response. This is safe but incomplete. Document every blocked action in the banner and the PR.
3. **Split clients.** Use a read client for preview reads and a write client that points at the preview database. This is a variation of option 1.

**Decision required before Phase 4.** The current plan text that says "one `$extends` seam" is not sufficient. Update it to the chosen option.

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

### API allowlist gaps to close

- `/home`: `/api/suggestions` is not allowlisted. Add it only if offline suggestions are wanted.
- `/analytics`: `/api/analytics/user` is not allowlisted. Add it or accept the offline gap.
- `/invite`: `/api/invite` is not allowlisted. Add it or accept the gap.
- `/marketplace`: `/api/integrations/transact` is not allowlisted. Add it or accept the gap.
- `/explore`: `/api/posts`, map style, and tiles are already covered.

Any addition must update both `public/sw.js` (`CACHEABLE_API`) and `app/lib/config/pwa.ts` (`PWA_CACHEABLE_API_PREFIXES`) in the same change. Add an assertion to `app/__tests__/config/pwa.test.ts`.

### Offline data for CSR pages

Yes, offline access needs the API response, not just the shell. The SW already caches allowlisted GET responses. The app also keeps a memory cache in `useCachedFetch`, but that cache is lost on reload. The SW cache is the durable layer. Do not rely on the memory cache for offline reload.

### Offline checklist to run after every phase

1. Install the SW, go offline, and reload `/`, `/home`, `/explore`, `/search`, `/blog`, `/about`, `/faq`.
2. Open a previously visited CSR route offline. The shell and cached data appear. No blank screen.
3. Open a protected route signed out. It redirects to login. Cached user data is not shown.
4. Confirm `/api/auth/*`, `/api/push/*`, and `/api/admin/*` are never served from cache.
5. Reconnect and confirm the offline queue replays.
6. Send a push and confirm the deep link opens the right route.
7. Measure CLS when data arrives on each CSR route.
8. Publish a new SW version and confirm the update prompt and one reload.

---

## 7. Security carry-forward

**Gate failed as of this audit.** `.env.example` still contains live-looking values in the committed file:

- An Accelerate `DATABASE_URL` with an embedded API key.
- A `DIRECT_URL` with a database password.
- A `SUPABASE_DATABASE_URL` with a database password.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
- `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

The Sprint 96 Phase 2 task says "redact and rotate leaked sample secrets", but the file is unchanged. Phase 2 is blocked until this is done. Treat every value as compromised, rotate it, and replace the sample with placeholders such as `your-key-here`.

**CI secret scanning:** add a basic scan to `.github/workflows/ci.yml`. Use `gitleaks` or a small grep script. The script should look for known prefixes: `sk_live`, `sk_`, a `postgres://` URL with a password, `eyJ` JWT bodies, and Upstash and Cloudinary key shapes. The scan must fail the job. A baseline allowlist may cover test fixtures only.

**Note:** this planning run did not rotate or edit `.env.example`. Rotation needs the provider consoles. Redaction should land in the same PR as the rotation.

---

## 8. Phase gate and acceptance

No Phase 1 code changes until these are approved:

- Route classification table above.
- Blog Option 1.
- Workers Free or Paid decision given the bcrypt CPU blocker.
- Preview isolation option.
- Each Node swap and its parity test.

Per-phase acceptance gate:
- **Vercel parity:** same routes, same auth and cookie behavior, same API envelopes, same headers and caching.
- **CPU:** measured in the real Worker. The must-stay-SSR set is empty, but middleware and API routes must fit under 10 ms or be listed as blockers.
- **UI:** manual pass on every CSR-after-shell route. No layout shift and no unauthenticated content flash.
- **Offline:** the checklist in section 6 is re-run at the end of each phase.

---

## 9. Open decisions

| Decision | Recommendation | Status |
| --- | --- | --- |
| Workers Free or Paid | Paid, because `bcryptjs` cost 10 is about 60 ms CPU. Free needs an external auth service. | Awaiting approval |
| Blog source | Option 1, database with build-time seed import. | Awaiting approval |
| Preview isolation | Separate preview database. `$extends` alone misses transactions and raw SQL. | Awaiting approval |
| Adapter | `@opennextjs/cloudflare` on Workers. `@cloudflare/next-on-pages` is deprecated. | From Sprint 96, still valid |
| Preview store | Follows from the isolation decision. KV or a separate Worker is no longer preferred for writes. | Awaiting approval |
| Node swaps | Approve each swap with its parity tests. | Awaiting approval |
| `.env.example` | Rotate and redact before Phase 2. Add CI secret scan. | Blocked |
