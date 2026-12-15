# Repository Map

> **Metadata**
>
> - last-updated-by: execute-feature 2026-12-15 (Prisma Workers runtime + custom domain; 1.0.4)
> - last-verified-against-code: 2026-12-15 (1.0.5 QA gate re-run in progress; prior gate live-verified on Worker `4b697242`)
> - staleness-policy: auto-regenerable - can be derived from `Get-ChildItem -Recurse` or `tree` command. Manual content only where intent cannot be derived from structure.

> **Overview:** Complete folder structure of the Along monorepo with purpose descriptions for each directory. This file is **auto-regenerable** - use tool-based discovery (filesystem MCP, git ls-tree) for ground truth, and treat manual entries here as supplementary context, not primary navigation.

---

## Folder Structure

```
along-app/
│
├── ai-system/              → AI development orchestration system
│   ├── agents/              → Role-based agent instruction files
│   ├── checkpoints/         → Session log and in-progress marker
│   ├── commands/            → Executable AI commands
│   ├── designs/             → HTML design files (17 pages)
│   ├── docs/                → PRD, design brief, prompts, roadmap
│   ├── index/               → Repo map and dependency graph
│   ├── memory/              → Decisions, lessons, architecture history
│   ├── operations/          → Operations guide
│   ├── planning/            → Project plan and task queue
│   ├── protocols/           → Entry, tiering, quality gate, escalation, verification, environment readiness, UI quality gate
│   ├── standards/           → Engineering principles, writing standard (ASD-STE100 style)
│   ├── summaries/           → Development history
│   └── testing/             → Test plan, test results, QA profile
│
├── mcp-server/              → Standalone ESM package: stdio MCP server (v4.2.0, own `node --test` runner; excluded from root jest)
│
├── .github/                 → GitHub configuration
│   ├── workflows/           → CI pipeline (ci.yml) + comment triggers (opencode, antigravity, cline, kilo)
│   └── summaries/           → Previous development phase summaries
│
├── prisma/                  → Database layer
│   ├── schema.prisma        → 21 models, 10 enums (incl. AccountDeletionStatus; NotificationType +ACCOUNT_DELETION_*/REPORT/MODERATION; Notification.metadata Json? - additive nullable deep-link payload [Sprint 80])
│   ├── migrations/          → 14 migrations (incl. 20261009000000_account_deletion: User deletion columns + AccountDeletionRequest + ACCOUNT_DELETION_* notifications; 20261019000000_notification_metadata: ADD COLUMN "metadata" JSONB [Sprint 80])
│   └── seed.ts              → Development seed data (idempotent, upsert by title)
│
├── public/                  → Static assets
│   ├── sw.js                → Custom service worker (PWA)
│   ├── offline.html         → Offline fallback page
│   ├── manifest.json        → PWA manifest
│   ├── icons/               → App icons (192x192, 512x512)
│   └── images/              → OG image, favicon, logos
│
├── app/                     → Application root (Next.js App Router)
│   ├── layout.tsx           → Root layout with 6 context providers + root-mounted PlatformTour (guest/auth) [Sprint 83] + ReviewNotice + conditional GoogleAnalytics (NEXT_PUBLIC_GA_ID opt-in) [Sprint 93]; GuestTourNotice retired/unmounted [Sprint 87]
│   ├── globals.css          → Global styles with Tailwind v4
│   ├── robots.ts            → Robots.txt config
│   ├── sitemap.ts           → Sitemap generation
│   ├── hooks/               → App-level custom hooks (useAuth, useFeedInteractions, useRequireAuth)
│   ├── generated/           → Code-generated files
│   ├── (auth)/              → Auth pages (login, register, OTP)
│   ├── (dashboard)/         → Main app (feed, explore, search, profile, leaderboard, marketplace, etc.)
│   ├── admin/               → Admin dashboard (period toggle 7/30/90 wired to stats KPIs + chart [Sprint 43]; hover tooltips on all charts via shared ChartTooltip + charts.ts registry [Sprint 45]; dedicated /admin/analytics page + GET /api/admin/analytics - KPIs, growth/engagement/validity/audience, top posts/contributors [Sprint 45]; scrollable links region + platform-consistent profile-linked AppUserLabel/AppAvatar identity [Sprint 45]; posts incl. Edit modal [Sprint 37]; users table with Active/Pending/Deleted filters + deleted view-only gating + row-actions dropdown [Sprint 44]; deletions queue with per-row Reverse/Delete-now dropdown [Sprint 44]; audit trail table [Sprint 37])
│   ├── (public)/            → Landing, about, contact, legal, faq, blog
│   │   ├── faq/             → FAQ page with categorized Q&A
│   │   ├── blog/            → Blog listing page
│   │   │   ├── posts/       → MDX blog post files
│   │   │   └── [slug]/      → Blog post detail page
│   ├── api/                 → REST API routes
│   │   ├── upload/          → Image upload (Cloudinary multipart) + cleanup/ (POST orphan purge: allowlisted along/* only, skips post-referenced URLs [Sprint 33])
│   │   ├── search/          → GET unified search (posts + users + tags; q/type/region/postType/cursor, search-bucket rate limit, Redis cache)
│   │   ├── maps/            → Keyless map proxy (Sprint 19): route/ (POST OSRM-first trace) + geocode/ (GET merged Nominatim+Photon+Open-Meteo, optional ?lat=&lng= near-rank) [Sprint 50] + reverse/ (GET label) + style/ (GET sanitized vector-style document, whitelisted names, Redis read-through [Sprint 77]), maps-bucket rate limit, Redis read-through, sanitized errors
│   │   ├── routes/trace/    → POST route trace (delegates to mapProxyService; contract unchanged)
│   │   ├── suggestions/     → GET ordered suggestions (route requests → routes → accounts, 1800s cache)
│   │   ├── bookmarks/       → GET/POST bookmark list + toggle (per-tab profile filtering)
│   │   ├── reviews/         → GET approved platform reviews (mine/authorId/cursor, edge-cached, SW cacheable) + POST upsert own review (PENDING, ACID, reviews-bucket rate limit, thank-you notify) [Sprint 25]
│   │   ├── push/            → Push notification API
   │   │   │   ├── subscribe/   → POST: subscribe to push
   │   │   │   ├── unsubscribe/ → POST: unsubscribe from push
   │   │   │   ├── send/        → POST: QStash-triggered push delivery
   │   │   │   └── vapid-public-key/ → GET: VAPID public key
   │   │   ├── users/
   │   │   │   ├── [id]/
   │   │   │   │   ├── route.ts        → GET (profile + earlyAdopter badge), PATCH (edit)
   │   │   │   │   ├── early-adopter/ → GET per-user badge status (rank from createdAt)
   │   │   │   │   ├── avatar/        → PATCH avatar config
   │   │   │   │   ├── follow/        → POST/DELETE follow/unfollow
   │   │   │   │   ├── followers/     → GET followers list
   │   │   │   │   └── following/     → GET following list
   │   │   │   ├── early-adopters/  → GET badge config + earliest-joined users (filtering/rewards tooling)
   │   │   │   └── by-username/[username]/
   │   │   │       └── route.ts       → GET user by username + isFollowing + earlyAdopter badge
│   │   ├── workers/         → QStash background worker endpoints
│   │   │   ├── feed-invalidate/
│   │   │   ├── rewards/
│   │   │   └── validity-recompute/
│   ├── components/          → React components
│   │   ├── ui/              → 43 App* universal component wrappers + SuggestionsPanel (live; Sprint 90 viewport-capped xl rail with its own vertical scroller) - incl. NEW AppTableRowActions (metadata-driven row-actions dropdown, className-preserving) + AppDropdown className/disabled/title passthrough [Sprint 44]
│   │   └── features/        → Domain-specific components (comments [CommentInput caret-explicit + AppAvatar, CommentList AppAvatar rows, PostCommentsModal shared feed/profile/search/detail (Sprint 39)], posts incl. LiveNavigationModal floating map+guide overlay [Sprint 28], RequestRouteModal/RequestRouteTrigger/RouteDraftsPanel (restore/update/delete)/ShareRouteModal edit mode + tabbed Details/Map/Score/Drafts composer (Sprint 85; Sprint 87 live distance/time hint; Sprint 90 mobile FAB opens the DashboardNav-local composer) + draft update-vs-new prompt, MapPins [MapRoutePin/MapUserDot anchor-stable], moderation [PostMenu owner-only Edit/Archive/Delete (Sprint 37), ReportDialog + ReportImageUpload screenshots (metadata.images, no migration) (Sprint 50)], profile [RewardsPanel, EarlyAdopterBadge, AuthLinkPanel, EmailSecurityPanel (verify/change-email/change-password, gated)], reviews [ReviewsPanel form+list+FAQ (own + read-only author-scoped) [Sprint 25], ReviewNotice dismissible floating review prompt [Sprint 82]], tour [PlatformTour guided spotlight wizard root-mounted [Sprint 82; Sprint 83 guest/auth + composer steps, click-through scrim, resume prompt; Sprint 87 post/trust/reaction/navigation + route-request steps; Sprint 86 scroll/event hand-off; Sprint 88 landing CTA + per-step allowEnd/navigation awareness-only], TourLaunchButton guest trigger [Sprint 83; Sprint 87 guest-banner CTA], GuestTourNotice deprecated/default-disabled/unmounted [Sprint 86; retired Sprint 87]], explore [ExploreSearchInput unified suggestions + recents (Sprint 39)], suggestions [EndlessCarousel, SuggestionsRail, FollowButton (text/icon/responsive variants [Sprint 59])], posts [PostCardFollow inline header follow (responsive, hide-when-following [Sprint 59])], events [frozen])
│   ├── lib/                 → Shared code
│   │   ├── services/        → 36 service modules (bugReportDedupService pure dedup identity/matcher + per-reporter advisory-lock helper → bug-reports/reports locked transactions [Sprint 80], post detail richness scorer + context derivation [Sprint 40], errorReport prefill builder + bug-report URL [Sprint 40], corroboration evidence blend single+batched + create-path reuse [Sprint 38], mediaCleanup ACID-safe Cloudinary orphan purge [Sprint 33], trustBreakdown canonical single+batched live breakdowns [Sprint 32], postShare universal Web-Share→clipboard→legacy [Sprint 31], mapProxy keyless trace/merged-geocode (openmeteo + dedupe + near-rank [Sprint 50])/reverse/sanitized style document read-through [Sprint 77], earlyAdopter rank/status/list, errorReport sanitized bug filing + chunk-load one-shot recovery + stable eb: idempotency key [Sprint 79], feed, search, routeDrafts, postModeration, mention, referral, notification, push sub, QStash, rewards, email, OTP/reset-token stores, etc.)
│   │   ├── cache/           → Client memoryCache (TTL Map, prefix invalidation, never-throw)
│   │   ├── hooks/           → useCachedFetch (read-through + SWR + in-flight dedup), useRequireAuth, usePostShare (shared post-share + config toasts [Sprint 31]), useUserLocation (passive GPS fix + movement watch [Sprint 23]), useRouteTrace (shared road-snapped trace: estimate + debounced proxy + cache + silent fallback [Sprint 28]), useOtpResend (server-adopted OTP cooldown timer + send/verify normalisation [Sprint 27]), useFollowStatus (cached follow-status read-through + in-flight dedup [Sprint 59]), useCursorList (reusable cursor list: cache-scoped first page, dedupe append, sync reset on cacheKey, mutate write-through → profile tabs [Sprint 78]), useVisibilityInterval (visibility-aware shared timer: pause hidden + one catch-up tick on visible, SSR-safe [Sprint 92])
│   │   ├── config/          → 97 config files incl. index.ts (count verified 2026-11-25; Sprint 92 += performance.ts CLIENT_POLLING_CONFIG/PUBLIC_READ_CACHE_CONFIG/publicReadCacheControl; Sprint 91 += navigationCamera.ts NAVIGATION_CAMERA_CONFIG + normalizeHeading/bearingDelta/shouldRotateToHeading/shouldResumeNavigationCamera; Sprint 87 += shareRoute detailsHint.mapValueTemplate/fillShareRouteHintTemplate + platformTour post/request/navigation steps + guest banner CTA; Sprint 88 += platformTour allowEnd/6s post windows + landing CTA + guest-banner row growth; Sprint 86 += guestTourNotice.ts serialized guest prompt gate/notice-event/cookie/install helpers (now retired/default-disabled) + platformTour scroll/step-action knobs; Sprint 82 += platformTour.ts spotlight-tour config/pure helpers + reviewNotice.ts gate matrix; floatingUi lanes.reviewNoticeBottomPx; admin.ts platformTourConfig card+validator; profileQuickLinks kind:"action" tour-replay; pwa/apiRegistry /api/tour cacheable; faq tour category + review-prompt; profileQuickLinks replay entry; Sprint 83 += audience/autoStartRoutes/guest/resume/timeout stepId contract + helpers (isTourAudience/selectVisibleTourSteps/resolveTourResumeIndex/isTourAutoStartRoute/tourStepTimeoutMs) + footer actionEvent + faq guests-auth/composer/resume; Sprint 84 += journeyTime boardingWaitMins/perStopDwellMins/checkpointDelayMins/providerCalibration + maxOverheadMins/maxStopsCounted + journeyOverheadMins/calibrateProviderDurationMins/estimateJourneyDurationMins + resolveJourneyDuration options; platformTour tooltipGapPx/tooltipMarginPx/tooltipMaxHeightRatio + resolveTourTooltipLayout; faq route-time-estimates en+pcm) (Sprint 80 += authSession.ts single-source AUTH_SESSION_CONFIG TTLs/cookie maxAges/OAuth handshake/grace toggle/client backoff → middleware + auth routes + AuthProvider + authSession tests; bugReports/reportAttachments dedupMaxCandidates + dedupLockPrefix → bugReportDedupService; rateLimits authRefresh bucket 45/15min; notificationRoutes REPORT/MODERATION bugId → /admin/bugs?highlight=; pwa push-mirror metadata.bugId; email bugReportNotification reportLink CTA; Sprint 78 += pagination.ts central PAGINATION_CONFIG surfaces + clampPageLimit → every cursor route/client caller + seo.ts DEFAULT_META.titleSuffix single-source SEO suffix; Sprint 77 += dbPool.ts runtime pooler strategy (DB_POOL_CONFIG/isTransactionModePoolerUrl/isSessionModePoolerUrl/buildPgAdapterOptions → prisma.ts; EMAXCONNSESSION fix) + mapStack styleProxyPath/styleCacheTtlSec/numericExpressionFallbacks/vectorStyleUpstreamUrl → /api/maps/style sanitized proxy; Sprint 75 += routeTags.ts unified tag limits (ROUTE_TAG_CONFIG + parseTagInput → ShareRouteModal/RequestRouteModal + drafts sanitizer + schema copy) + safeRefresh.ts safe-refresh contract (SAFE_REFRESH_CONFIG protected keys → app/lib/pwa/safeClientRefresh; Sprint 76 += `along-safe-refresh-done-at` preserve entry) + siteNotice.ts refreshNotice/announcements SiteConfig keys + normalizeAnnouncements/isSafeAnnouncementHref + opaque warning-surface tokens + (Sprint 76 refresh once-flag: completedAtKey/7-day completedTtlMs + isSafeRefreshCompleted helper + copy.refresh.note catch-all + i18nKeys.refreshNote) + admin.ts refreshNotice simple card + announcements editors/defaults/validator; mapPicker.ts cardMaxHeight/optionListClass; Sprint 72 += mapView.ts deferred-recenter config (MAP_VIEW_CONFIG + shouldDeferFit) + mapPicker.ts tap-assign/focus config (MAP_PICKER_CONFIG) + locationSuggestions extractPlusCodeToken/plusCodeLocalityFallback + mapStack routingBases/routingProfiles/profile-slug helpers + faq 4 maps items en+pcm; Sprint 68 += mapTooltips.ts detailed/mini tooltip registry + pure tap/segment helpers → RouteMap; Sprint 63 += notificationPreferences.ts 13-key defaults/normalize/validate/TYPE-map/META + barrel; Sprint 62 += routeRequestAudience.ts audience mode/cap/SiteConfig-key/normalize/validate/meta + admin.ts audience editors/defaults/validation/card; Sprint 61 += admin.ts ADMIN_CONFIG_DEFAULTS/merge/validate/SIMPLE_CARDS/dedicated-keys + vehicles borderClass + rewards REWARD_TIER_DISPLAY; Sprint 59 += postFollow.ts follow registry + routeRequest label/shortLabel/responsive classes + feedAlgorithm ownPostsWeight + faq route-requests category; Sprint 58 += traffic.ts levels/thresholds/rush/legend + pure helpers; Sprint 56 += studioLayout.ts preview heights/sticky builders + feedAlgorithm diversity KEY/META/normalize/validate + search SEARCH_ANALYTICS_CONFIG/helpers + charts zero-results copy; Sprint 55 += search.ts loose-search registry + scrollbar.ts SCROLLBAR_CONFIG + feedAlgorithm FEED_DIVERSITY_CONFIG/applyFeedDiversity + trustDisplay tooltip knobs; Sprint 52 += featuredBlogs section/CTA/maxItems + pick/featuredBlogHref; audit report/blog action entries) (broad suggestions += locationSuggestions min2/debounce/limit/timeout/coordinate (paren-aware)/reorder/URL/OLC-plus-code/strip-house-number helpers) (Sprint 51 += notificationRoutes, bugReports, ADMIN_TABLE_SORT_META/ADMIN_PAGINATION_META in admin.ts) (profileValidation display-name normalize/validate [Sprint 48], validityConfig DETAIL_SCORING_CONFIG richness bonuses [Sprint 40], errorReporting bugReportPath/toast-CTA/prefill scaffolding [Sprint 40], navigation Search entry + footer Search link + profileQuickLinks Search route [Sprint 40], trustDisplay TRUST_BREAKDOWN_DESCRIPTIONS tooltip help + validityConfig CORROBORATION_CONFIG evidence blend [Sprint 38], audit trail display labels/variants/sanitizers [Sprint 37], leaderboardLinks canonical /leaderboard cross-links [Sprint 34], profileQuickLinks accountTab/scroll/route quick-links [Sprint 34], authLink connected-state copy/resolver [Sprint 34], mediaCleanup allowlist/toggles/account-retention/guardLivePostReferences [Sprint 33; Sprint 57 guard], trustDisplay compact/full keys + tier derivation [Sprint 32], validityConfig reputation/engagement/report weights + VALIDITY_SIGNAL_BOUNDS + postActions shareLabel/shareTitleDefault/postPath [Sprint 31], like/dislike active + icon classes [Sprint 42], routeValidation composer/fare/sanitize validators [fix-build 2026-10-09; Sprint 36 destination-skip], routePins canonical origin+intermediates+destination builder + ROUTE_PINS_CONFIG + navigation LIVE_NAVIGATION_CONFIG [Sprint 28], authVerification OTP TTL/cooldown/attempts/copy/maskEmail + pushPrompt storage/dismiss/outcome-copy/iOS-detect + opaque surface tokens [Sprint 27; Sprint 58], reviews registry REVIEWS_CONFIG/CTA-cadence/author-name [Sprint 25], footer i18nKey + faq FAQ_PCM + rateLimits reviews bucket [Sprint 25], pwa v4 locales-precache/config-cache/banner-copy/REVIEW-mirror [Sprint 25], routeSteps destination no-fare/no-vehicle rule + normalize [Sprint 23], env effective-env PROJECT_ENV-wins [Sprint 22], email wrapper/icons/default-vars + EMAIL_BUILDER_CONFIG blocks/catalog [Sprint 22], mapPins anchor-stable pins/user-dot [Sprint 20], mapStack keyless tiles/routing/geocode/TTLs/attributions [Sprint 19; Sprint 50 += openmeteo provider/upstream/order], reportAttachments 3/2MB/folder/sanitize [Sprint 50], paginationUi view-more/navigator copy [Sprint 50], floatingUi lanes/dock/laneBottom [Sprint 50], earlyAdopter badge key/defaults/validation/labels, reviews/SITE_REVIEWS, carousel, shareRoute (Sprint 85 += tab metadata/defaultTab/detailsHint/mapPanelHeight + resolveShareRouteTabId), routeDrafts, routeRequest, toast, postActions, postSubmit, moderation incl. immutablePostFields, notifications incl. DISLIKE/NEW_ROUTE, inviteConfig points-cap policy, navigation incl. isAdminRole, errorReporting category/endpoint/caps/copy, footer layout)
│   │   ├── db/              → Database layer (prisma.ts - per-request PrismaPg client from the Hyperdrive binding via requestContext.ts AsyncLocalStorage on Workers [1.0.5], globalThis singleton + pooler-aware PrismaPg via dbPool.buildPgAdapterOptions [Sprint 77] outside Workers, redis.ts)
│   │   ├── hooks/           → Server-compatible custom React hooks
│   │   ├── schemas/         → Zod validation schemas
│   │   ├── streams/         → Reactive streams
│   │   ├── types/           → TypeScript type definitions
│   │   ├── integrations/    → External service clients (transact, tega)
│   │   └── utils/           → 13 utility modules (mapStyleSanitize coalesce-wrap data-driven numeric style expressions [Sprint 77], blog, blogImages resolve/extract/collect/diff [Sprint 54], pushClient [Sprint 27: env guards + in-gesture permission + detailed reasons], siteConfig, etc.) + emailSanitize (allowlist/escape) + emailBuilder (blocks↔HTML↔text lossless) + emailTemplates (escaped interpolation, shared defaults) [Sprint 22]
│   └── providers/           → 6 context providers (Auth, OnlineStatus, Push, GlobalModal, GlobalToast, CookieConsent) + I18n (bundled-EN seed, last-good cache, cookie sync, tf() fallback [Sprint 25])
│
├── node_modules/            → Installed dependencies
│
├── scripts/                 → DB maintenance scripts
│   ├── backup-seed-data.ts  → Dumps seed-marked rows to backups/seed-backup-<ts>.json
│   ├── clear-seed-data.ts   → Deletes seed markers only (manual, backup-first)
│   ├── restore-seed-backup.ts → Restores a seed backup
│   └── reset-prod-db.ts     → Full prod reset (manual-only since 2026-10-08 - UNHOOKED from vercel-build after clean-DB build)
│
├── instrumentation.ts       → Sentry runtime hooks
├── instrumentation-client.ts → Sentry client entry (Turbopack; re-exports sentry.client.config)
├── next.config.mjs          → Next.js config (Sentry, PWA headers, images)
├── tailwind.config.ts       → Tailwind theme (colors, shadows, radii)
├── postcss.config.mjs       → PostCSS with @tailwindcss/postcss
├── tsconfig.json            → TypeScript config with path aliases
├── jest.config.js           → Jest config with coverage thresholds
├── jest.setup.js            → Jest global mocks
├── .eslintrc.json           → ESLint config
├── .env                     → Environment variables (populated)
├── .env.example             → Environment variable template
├── package.json             → Project manifest and scripts
└── README.md                → Project overview
```

---

## Sprint 96 additions (2026-12-13 and 2026-12-14)

| Path | Purpose |
| ---- | ------- |
| `services/auth/` | Standalone Next.js auth service for Vercel. Owns the 10 bcrypt/OTP route groups, copied auth libs, a Prisma schema copy, `vercel.json`, and an env sample. |
| `services/auth/middleware.ts`, `services/auth/lib/cors.ts` | Env-driven CORS fallback for direct browser calls. The same-origin proxy stays primary. |
| `open-next.config.ts` | OpenNext Cloudflare adapter config. |
| `wrangler.jsonc` | Worker name, `main`, `nodejs_compat`, assets, observability, the `alongng.com` custom domain, the `HYPERDRIVE` binding (with a loopback `localConnectionString` placeholder for OpenNext's CI `getPlatformProxy`), the daily cron trigger, and `preview_urls: true` plus the populated `previews` block (vars + production Hyperdrive, no write isolation). |
| `worker.ts` | Worker entry that wraps the generated OpenNext `fetch` handler and adds the `scheduled` deletion sweep. |
| `middleware.ts`, `app/lib/utils/auth.ts` | Edge-safe `jose/jwt/sign` and `jose/jwt/verify` subpath imports (no JWE barrel path). |
| `app/lib/db/redis.ts` | `@upstash/redis/cloudflare` export, the Workers build without `process.version`. |
| `.gitleaks.toml` | Current-tree secret-scan config with a fixtures-only allowlist. |
| `app/api/auth/[...path]/route.ts` | Same-origin proxy to `AUTH_SERVICE_URL` for the moved auth paths; 503 fail-closed. |
| `app/lib/pwa/apiCachePurge.ts` | Clears the API cache on logout and identity change through `CLEAR_API_CACHE`. |

---

## Directory Descriptions

| Directory                        | Purpose                                                                                                                                          | Key Files                                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `ai-system/`                     | AI development orchestration - agent instructions, plans, protocols, designs                                                                     | `protocols/entry-protocol.md`, `planning/task-queue.md`, `designs/*.html`                                                  |
| `.github/`                       | GitHub CI and project documentation                                                                                                              | `workflows/ci.yml`, `plan.md`, `project-context.md`                                                                        |
| `prisma/`                        | Database schema, migrations, and seed data                                                                                                       | `schema.prisma` (21 models, 10 enums incl. PostType + extended NotificationType), `seed.ts` (idempotent), `migrations/` (14) |
| `scripts/`                       | Seed backup/clear/restore tooling (manual-only, seed-markers only) + full prod reset script (manual-only, unhooked from builds)                  | `backup-seed-data.ts`, `clear-seed-data.ts`, `restore-seed-backup.ts`, `reset-prod-db.ts`                                  |
| `public/`                        | Static assets served at root path                                                                                                                | `sw.js` (service worker), `manifest.json`, `offline.html`                                                                  |
| `app/lib/config/pwa.ts`          | PWA policy registry (caches, precache, push mirror, heartbeat, install registry)                                                                 | versioned cache names, predicates, PWA_PUSH_MIRROR, toast copy, PWA_INSTALL_CONFIG, isStandaloneDisplay                    |
| `app/lib/config/performance.ts`  | Runtime cost policy registry (Sprint 92)                                                                                                         | CLIENT_POLLING_CONFIG (pauseWhenHidden/refreshOnVisible/resumeDelayMs), PUBLIC_READ_CACHE_CONFIG, publicReadCacheControl   |
| `app/lib/hooks/useVisibilityInterval.ts` | Shared visibility-aware interval hook (Sprint 92)                                                                                        | ref-held callback, pause on hidden, one catch-up tick on visible, SSR-safe                                                 |
| `app/lib/analytics.ts`        | Typed GA4 custom-event helper (Sprint 93) plus Sprint 95 call sites (share, search, install, register)                                    | trackAnalyticsEvent (constrained event-name/param map, no-search-text/no-PII guard, no-op without NEXT_PUBLIC_GA_ID)       |
| `middleware.ts`               | Edge auth gate + refresh grace + maintenance enforcement. Sprint 95: grace also covers `/api/auth/me`, repair endpoints stay raw.        | isAuthRepairEndpoint, refreshAccessGrace, nextWithAccessCookie                                                             |
| `app/providers/AuthProvider.tsx` | Client session state. Sprint 95: `sessionResolved` gates `isGuest` and redirects so transient failures do not fabricate a guest.        | user, isLoading, sessionResolved, isGuest, refresh, logout                                                                |
| `app/hooks/useRequireAuth.ts` | Dashboard auth gate; consumes context `isGuest` and redirects only after `sessionResolved` (Sprint 95).                                    | useRequireAuth(redirectTo)                                                                                                |
| `app/lib/config/authOffline.ts` | Offline identity snapshot registry; TTL 30 days to match the remembered-session window (Sprint 95).                                       | AUTH_OFFLINE_CONFIG, read/write/clearAuthSnapshot                                                                          |
| `app/lib/config/safeRefresh.ts` | Safe-refresh preservation registry; Sprint 95 adds tour, guest-tour, announcement, review, offline-queue, and reload-guard keys.          | SAFE_REFRESH_CONFIG                                                                                                       |
| `public/sw.js`                | Service worker v7. Bypasses `/_next/` and RSC/prefetch; navigation network race with 4.5s timeout and cache fallback (Sprint 95).        | CACHE_VERSION, NAV_TIMEOUT_MS, PRECACHE, fetch strategies                                                                  |
| `app/components/pwa/`            | Offline/push/install/update UI (banner, cached notice, push opt-in inline+floating, install prompt, SW update prompt, notices hub, SW registrar) | OfflineBanner, CachedDataNotice, PushManager, InstallPrompt, ServiceWorkerUpdatePrompt, PwaNotices, ServiceWorkerRegistrar |
| `app/lib/services/pushSender.ts` | Web Push fan-out mirrored from in-app notifications                                                                                              | fanOutPush (VAPID direct, 410 prune, never throws)                                                                         |
| `app/lib/utils/offlineGuard.ts`  | Offline gating + sanitized network-error copy                                                                                                    | requireOnline, isOfflineError, offlineFriendlyError                                                                        |
| `app/lib/pwa/`                   | PWA client runtime helpers                                                                                                                        | safeClientRefresh (Sprint 75: SAFE_REFRESH_CONFIG storage clear + Cache Storage wipe + SW unregister + cache-busted reload; fail-open, cookies untouched; Sprint 76: self-records the `along-safe-refresh-done-at` once-flag at sequence start, preserve-whitelisted so it survives the storage sweep) |
| `app/`                           | Next.js App Router pages, API routes, components, providers, config registries                                                                   | `layout.tsx` (conditional `GoogleAnalytics` [Sprint 93]), `globals.css`, `providers/`, `api/`, `components/ui/`, `lib/config/`, `lib/analytics.ts` |
| `node_modules/`                  | NPM dependencies                                                                                                                                 | -                                                                                                                          |

---

## Entry Points

### Database Transfer Tooling

The `scripts/` tree now also contains `db-migrate-supabase.ts`,
`db-backup.ts`, `db-restore.ts`, `backup-supabase.ts`, and the shared
`scripts/lib/dbTransfer/` library for checksummed dumps, journaled resume,
schema/load planning, transactional restore, and verification.

| Purpose                | File                                    |
| ---------------------- | --------------------------------------- |
| Application root       | `app/layout.tsx`                        |
| Global styles          | `app/globals.css`                       |
| Next.js configuration  | `next.config.mjs`                       |
| Database schema        | `prisma/schema.prisma`                  |
| Server instrumentation | `instrumentation.ts`                    |
| Environment validation | `.env` / `.env.example`                 |
| CI pipeline            | `.github/workflows/ci.yml`              |
| AI agent instructions  | `ai-system/protocols/entry-protocol.md` |
