/**
 * PWA registry - single source of truth for installability, offline caching,
 * push, and offline UX copy. Zero app deps (config layer only).
 *
 * `public/sw.js` and `public/manifest.json` mirror these values. The service
 * worker is plain JS (no bundler), so it cannot import this file - keep the
 * two in sync and bump PWA_CACHE_VERSION when the precache list changes.
 */

export const PWA_CACHE_VERSION = "v8";

export const PWA_CACHE_NAMES = {
  static: `along-static-${PWA_CACHE_VERSION}`,
  dynamic: `along-dynamic-${PWA_CACHE_VERSION}`,
  api: `along-api-${PWA_CACHE_VERSION}`,
  images: `along-images-${PWA_CACHE_VERSION}`,
  maps: `along-maps-${PWA_CACHE_VERSION}`,
} as const;

/** Cache sizes - bounded so the SW never grows storage unboundedly. */
export const PWA_CACHE_LIMITS = {
  dynamic: 60,
  api: 80,
  images: 120,
  maps: 200,
} as const;

/**
 * App-shell routes precached on install. All are guest-accessible (see
 * middleware.ts guestRoutes) so addAll never fails on auth redirects.
 * Auth-gated pages (/bookmarks, /notifications, …) are runtime-cached instead.
 */
export const PWA_PRECACHE_ROUTES = [
  "/",
  "/home",
  "/explore",
  "/search",
  "/about",
  "/faq",
  "/blog",
  "/manifest.json",
  "/offline.html",
  // Config registry: locale dictionaries are fetched client-side by
  // I18nProvider - precaching them stops raw keys (e.g. guest.signIn)
  // leaking into the UI on first offline load.
  "/locales/en.json",
  "/locales/pcm.json",
] as const;

export const PWA_OFFLINE_FALLBACK = "/offline.html" as const;

/**
 * Cached destinations advertised on the offline fallback page. Precached
 * entries resolve on any device; `runtimeCached` entries resolve when the
 * user visited them while online (SW dynamic cache: network-first pages +
 * SWR API caches). Protected pages (/profile, /notifications) must stay out
 * of the precache list (precaching them would store the login redirect), so
 * they are advertised as runtime-cached with honest copy.
 */
export const PWA_CACHED_DESTINATIONS = [
  { href: "/", label: "Landing", description: "Welcome + latest routes", runtimeCached: false },
  { href: "/home", label: "Home feed", description: "Recently loaded posts", runtimeCached: false },
  { href: "/explore", label: "Explore", description: "Recently viewed routes", runtimeCached: false },
  { href: "/search", label: "Search", description: "Recent searches", runtimeCached: false },
  { href: "/profile", label: "Profile", description: "Your profile, if visited while online", runtimeCached: true },
  { href: "/notifications", label: "Notifications", description: "Cached notifications, if visited while online", runtimeCached: true },
  { href: "/faq", label: "FAQ", description: "Help & offline tips", runtimeCached: false },
  { href: "/about", label: "About", description: "About Along", runtimeCached: false },
  { href: "/blog", label: "Blog", description: "Cached articles", runtimeCached: false },
] as const;

/** API paths the SW must NEVER cache (auth/session integrity). */
export const PWA_NEVER_CACHE_API = [
  "/api/auth/",
  "/api/push/",
  "/api/otp",
  "/api/admin/",
] as const;

/** GET endpoints safe for stale-while-revalidate runtime caching. */
export const PWA_CACHEABLE_API_PREFIXES = [
  // NOTE: bare "/api/posts" (no trailing slash) so query-form URLs
  // ("/api/posts?limit=20&userId=…", used by profile tabs) match too -
  // "/api/posts/" alone never matches them via startsWith.
  "/api/posts",
  "/api/posts/feed",
  "/api/search",
  "/api/notifications",
  "/api/leaderboard",
  // Profile surfaces: own/public profile, rewards history, bookmarks tab.
  "/api/users",
  "/api/rewards",
  "/api/bookmarks",
  "/api/site-config",
  "/api/config",
  "/api/faq",
  "/api/blog",
  // Approved platform reviews back the About page; GET-only caching is safe
  // (the SW only caches GET - review POSTs always hit the network).
  "/api/reviews",
  // Platform-tour config (GET-only; the tour runs offline from bundled
  // defaults, this cached copy covers admin overrides while offline).
  "/api/tour",
  // Signed-in / personal surfaces. Each is purged on logout or an identity
  // change (CLEAR_API_CACHE) so a shared device never serves another user's
  // cached response. See purgeApiCache in app/lib/pwa/apiCachePurge.ts.
  "/api/suggestions",
  "/api/analytics/user",
  "/api/invite",
  "/api/integrations/transact",
] as const;

export function isNeverCacheApi(pathname: string): boolean {
  return PWA_NEVER_CACHE_API.some((p) => pathname.startsWith(p));
}

export function isCacheableApi(pathname: string): boolean {
  if (isNeverCacheApi(pathname)) return false;
  return PWA_CACHEABLE_API_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Map-tile hosts cached runtime-only (opaque, SWR, bounded). */
export const PWA_MAP_TILE_HOSTS = [
  "tiles.openfreemap.org",
  "tile.openstreetmap.org",
  "demotiles.maplibre.org",
  "api.maptiler.com",
] as const;

export function isMapTileHost(hostname: string): boolean {
  return PWA_MAP_TILE_HOSTS.some(
    (h) => hostname === h || hostname.endsWith(`.${h}`),
  );
}

/** Background-sync tags consumed by the SW sync handler. */
export const PWA_SYNC_TAGS = {
  offlineQueue: "along-offline-queue",
} as const;

/**
 * Offline heartbeat - detects captive portals / flaky networks.
 *
 * Raised 30s → 60s and gated by `useVisibilityInterval` (paused while the
 * tab is hidden, one catch-up tick on return). Connectivity events already
 * fire instantly; the passive sweep only needs to catch captive portals, so
 * halving the cadence + dropping background ticks keeps detection without
 * invoicing a function per tab per 30s (Vercel Fluid Active CPU).
 */
export const PWA_HEARTBEAT = {
  url: "/api/health",
  intervalMs: 60_000,
  timeoutMs: 6_000,
} as const;

export const PWA_TOAST_COPY = {
  wentOffline: "You are offline. Showing cached content - changes will sync when you reconnect.",
  backOnline: "Back online. Refresh to stay updated.",
  blockedOffline: "You are offline. This needs a connection - please try again when back online.",
  cachedNotice: "Cached data shown offline. Refresh when back online to stay updated.",
  // Offline banner collapse/expand (banner must never block interaction).
  collapse: "Minimize",
  expand: "Offline info",
  collapsedLabel: "Offline",
  retry: "Retry",
} as const;

/** Offline banner collapse state (persisted per device, survives reloads). */
export const PWA_OFFLINE_BANNER = {
  storageKey: "along-offline-banner-collapsed",
  /** Start collapsed on small screens where the banner covers the most UI. */
  defaultCollapsed: false,
} as const;

export const PWA_PUSH_DEFAULTS = {
  title: "Along",
  body: "You have a new notification",
  icon: "/icon-192.png",
  badge: "/icon-192.png",
  url: "/notifications",
  tag: "along-notification",
  renotify: false,
} as const;

/**
 * Install-prompt registry - single source of truth for the PWA "install"
 * notice. Zero app deps (config layer only).
 *
 * The notice must (a) use the deferred beforeinstallprompt when the browser
 * offers it, (b) explain manual install (Add to Home Screen / address-bar
 * icon) when it doesn't (notably iOS), and (c) stay hidden once resolved -
 * via local flags, not server state (guests can install too).
 */
export interface PwaInstallConfig {
  storage: {
    /** Set when the app is installed (appinstalled event / standalone). */
    installedKey: string;
    /** Timestamp of the last user dismissal (respected for dismissTtlMs). */
    dismissedAtKey: string;
    /** How long a dismissal hides the prompt. */
    dismissTtlMs: number;
  };
  copy: {
    title: string;
    body: string;
    install: string;
    installing: string;
    later: string;
    installedToast: string;
    dismissed: string;
    iosHelp: string;
    manualHelp: string;
    howTo: string;
  };
}

export const PWA_INSTALL_CONFIG: PwaInstallConfig = {
  storage: {
    installedKey: "along-pwa-installed",
    dismissedAtKey: "along-pwa-dismissed-at",
    dismissTtlMs: 14 * 24 * 60 * 60 * 1000, // 14 days
  },
  copy: {
    title: "Install Along",
    body: "Add Along to your home screen for fast, offline-friendly access.",
    install: "Install app",
    installing: "Installing…",
    later: "Not now",
    installedToast: "Along installed - see you on the home screen.",
    dismissed: "Dismiss install prompt",
    iosHelp: "On iPhone: tap Share → Add to Home Screen, then open Along from your home screen.",
    manualHelp: "Open your browser menu → Install / Add to Home Screen, then open Along from there.",
    howTo: "How to install",
  },
};

/**
 * FAQ deep-links for the PWA help (?) affordances. The FAQ client honors
 * `?q=` as initial search text and `#<category-id>` to open + scroll to a
 * section, so these land users on filtered, relevant answers. Single source
 * of truth - notice components must reference these, never hardcode paths.
 */
export const PWA_FAQ_LINKS = {
  /** Install notice help → install answer inside Offline & App. */
  installHelp: "/faq?q=install#offline-pwa",
  /** Push notice help → notifications answer inside Offline & App. */
  pushHelp: "/faq?q=notifications#offline-pwa",
  /** Offline banner help → offline answers inside Offline & App. */
  offlineHelp: "/faq?q=offline#offline-pwa",
} as const;

/**
 * Service-worker update registry - single source of truth for how an
 * installed PWA picks up new versions. Zero app deps (config layer only).
 *
 * Behaviour (client + public/sw.js both honor this):
 * - The browser revalidates /sw.js on navigation AND the registrar calls
 *   `registration.update()` periodically (interval + on visible/online/focus),
 *   so updates are found even for long-lived installed sessions.
 * - A newly installed worker WAITS (no auto skipWaiting) while a page is
 *   controlled; the client shows a non-blocking prompt instead of
 *   force-reloading under the user. Tapping Update posts SKIP_WAITING, the
 *   new worker activates + claims, `controllerchange` fires, and the page
 *   reloads exactly once to pick up the new shell.
 * - First installs (no controller) activate immediately with no prompt.
 */
export interface PwaUpdateConfig {
  /** How often to call registration.update() while the app is open. */
  checkIntervalMs: number;
  /** Also check when the tab becomes visible / window regains focus. */
  checkOnVisible: boolean;
  /** Also check when the device comes back online. */
  checkOnOnline: boolean;
  /** DOM CustomEvent name the registrar dispatches when an update is ready. */
  updateReadyEvent: string;
  storage: {
    /** Set when a reload-for-update has been triggered (loop guard). */
    reloadedKey: string;
    /** Timestamp of the last user dismissal (respected for dismissTtlMs). */
    dismissedAtKey: string;
    /** How long a dismissal hides the update prompt. */
    dismissTtlMs: number;
  };
  copy: {
    title: string;
    body: string;
    update: string;
    updating: string;
    later: string;
    dismissed: string;
    updatedToast: string;
  };
}

export const PWA_UPDATE_CONFIG: PwaUpdateConfig = {
  checkIntervalMs: 60 * 60 * 1000, // 1h - frequent enough for day-long sessions, cheap (one HEAD-scale fetch)
  checkOnVisible: true,
  checkOnOnline: true,
  updateReadyEvent: "along:sw-update-ready",
  storage: {
    reloadedKey: "along-sw-update-reloaded",
    dismissedAtKey: "along-sw-update-dismissed-at",
    dismissTtlMs: 24 * 60 * 60 * 1000, // 1 day - re-prompt next day if still not updated
  },
  copy: {
    title: "Update available",
    body: "A new version of Along is ready. Update to get the latest fixes and features.",
    update: "Update now",
    updating: "Updating…",
    later: "Later",
    dismissed: "Dismiss update prompt",
    updatedToast: "Along updated - you're on the latest version.",
  },
};

/** Client ↔ SW message vocabulary. Plain strings (SW has no bundler). */
export const PWA_SW_MESSAGES = {
  skipWaiting: "SKIP_WAITING",
  /** SW → client: a waiting worker is ready (carries `version`). */
  updateReady: "SW_UPDATE_READY",
  /** SW → client on activation (carries `version`). */
  activated: "SW_ACTIVATED",
  /** Client → SW: ask for the running cache version. */
  getVersion: "GET_SW_VERSION",
  /** SW → client: answer to GET_SW_VERSION (carries `version`). */
  version: "SW_VERSION",
  /**
   * Client → SW: delete the API cache. Sent on logout and on an identity
   * change so personalized GET responses cannot leak across users.
   */
  clearApiCache: "CLEAR_API_CACHE",
} as const;

/** True when the page already runs as an installed PWA (standalone). */
export function isStandaloneDisplay(): boolean {
  try {
    if (typeof window === "undefined") return false;
    if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
    const nav = window.navigator as unknown as { standalone?: boolean };
    if (typeof nav.standalone === "boolean" && nav.standalone) return true;
    return false;
  } catch {
    return false;
  }
}

import { resolveNotificationRoute } from "./notificationRoutes";

/** Options every push mirror URL builder accepts (metadata carries e.g. bugId). */
export interface PushMirrorUrlOpts {
  postId?: string;
  commentId?: string;
  metadata?: Record<string, unknown> | null;
}

/**
 * In-app notification type → push payload. Mirrors every in-app type (and
 * every emailed type) so push, in-app, and email stay in lockstep. Non-critical:
 * unknown future types fall back to the generic payload instead of breaking.
 */
export const PWA_PUSH_MIRROR: Record<
  string,
  {
    title: string;
    body: (message: string) => string;
    url: (opts: PushMirrorUrlOpts) => string;
  }
> = {
  LIKE: { title: "New like", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  DISLIKE: { title: "New feedback", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  COMMENT: { title: "New comment", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  FOLLOW: { title: "New follower", body: (m) => m, url: () => "/notifications" },
  MENTION: { title: "You were mentioned", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  WELCOME: { title: "Welcome to Along", body: (m) => m, url: () => "/home" },
  ROUTE_REQUEST: { title: "Route request", body: (m) => m, url: () => "/notifications" },
  ROUTE_RESPONSE: { title: "Route response", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  NEW_ROUTE: { title: "New route", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  REWARD: { title: "Reward earned", body: (m) => m, url: () => "/notifications" },
  BADGE: { title: "New badge", body: (m) => m, url: () => "/notifications" },
  VERIFIED: { title: "Route verified", body: (m) => m, url: (o) => (o.postId ? `/posts/${o.postId}` : "/notifications") },
  REPORT: {
    title: "Report update",
    body: (m) => m,
    // Assigned-admin reports deep-link to the queue entry; everything else
    // falls back to /notifications (mirrors resolveNotificationRoute).
    url: (o) =>
      o.metadata && typeof o.metadata.bugId === "string"
        ? `/admin/bugs?highlight=${encodeURIComponent(o.metadata.bugId)}`
        : "/notifications",
  },
  MODERATION: {
    title: "Moderation update",
    body: (m) => m,
    url: (o) =>
      o.metadata && typeof o.metadata.bugId === "string"
        ? `/admin/bugs?highlight=${encodeURIComponent(o.metadata.bugId)}`
        : "/notifications",
  },
  ACCOUNT_DELETION_REQUESTED: { title: "Account deletion requested", body: (m) => m, url: () => "/notifications" },
  ACCOUNT_DELETION_CANCELLED: { title: "Account deletion cancelled", body: (m) => m, url: () => "/notifications" },
  ACCOUNT_DELETION_COMPLETED: { title: "Account deletion completed", body: (m) => m, url: () => "/notifications" },
  // Platform-review thank-you (sent as REWARD in-app; explicit entry keeps
  // push copy stable even though the in-app type is REWARD).
  REVIEW: { title: "Thanks for your review", body: (m) => m, url: () => "/about" },
};

export function resolvePushPayload(
  type: string,
  message: string,
  opts: PushMirrorUrlOpts = {},
): { title: string; body: string; url: string } {
  const mirror = PWA_PUSH_MIRROR[type];
  // Single source of truth for the URL: the shared deep-routing resolver.
  // The per-type `url` lambdas above stay as documentation/fallback; the
  // resolver guarantees in-app clicks and push clicks land in the same place
  // (post → post, comment → post?comment=, report assignment → admin queue
  // entry, everything else → /notifications).
  let url: string;
  try {
    url = resolveNotificationRoute({
      type,
      postId: opts.postId ?? null,
      commentId: opts.commentId ?? null,
      metadata: opts.metadata ?? null,
    });
  } catch {
    if (!mirror) {
      return {
        title: PWA_PUSH_DEFAULTS.title,
        body: message || PWA_PUSH_DEFAULTS.body,
        url: opts.postId ? `/posts/${opts.postId}` : PWA_PUSH_DEFAULTS.url,
      };
    }
    url = mirror.url(opts);
  }
  if (!mirror) {
    return { title: PWA_PUSH_DEFAULTS.title, body: message || PWA_PUSH_DEFAULTS.body, url };
  }
  return { title: mirror.title, body: mirror.body(message), url };
}
