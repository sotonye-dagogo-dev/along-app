/* Along service worker - offline-first PWA core.
 *
 * Mirrors app/lib/config/pwa.ts (plain JS here: SW has no bundler).
 * Bump CACHE_VERSION there AND below when the precache list changes.
 *
 * Update lifecycle (mirrors PWA_UPDATE_CONFIG in app/lib/config/pwa.ts):
 * - install precaches WITHOUT skipWaiting, so a running page is never
 *   yanked underneath the user. The client detects the waiting worker via
 *   `updatefound` and shows a prompt; the user's Update tap posts
 *   SKIP_WAITING, the worker activates + claims, and the page reloads once.
 * - First installs (no controller) need no prompt: activate + claim takes
 *   effect immediately and the client reload guard stays clear.
 * - The worker broadcasts SW_UPDATE_READY on install (to controlled
 *   clients) and SW_ACTIVATED on activate, and answers GET_SW_VERSION -
 *   all carrying CACHE_VERSION so the UI can label the pending update.
 *
 * Strategies:
 * - Precache app shell (install) - guest-accessible routes only, so install
 *   never fails on auth redirects.
 * - Navigations: network-first, cache-fallback, offline.html fallback.
 * - Cacheable GET /api/*: stale-while-revalidate (bounded). Auth/push/admin
 *   APIs are NEVER cached - session integrity first.
 * - Static assets: cache-first. Images: SWR (bounded). Map tiles (keyless
 *   hosts): SWR opaque (bounded) so maps degrade gracefully offline.
 * - Background sync replays the localStorage offlineQueue (same shape as
 *   app/lib/services/offlineQueue.ts) with credentials included.
 * - Push mirrors every in-app notification; click focuses/opens the URL.
 */

const CACHE_VERSION = "v8";
const STATIC_CACHE = `along-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `along-dynamic-${CACHE_VERSION}`;
const API_CACHE = `along-api-${CACHE_VERSION}`;
const IMAGE_CACHE = `along-images-${CACHE_VERSION}`;
const MAP_CACHE = `along-maps-${CACHE_VERSION}`;
const ALL_CACHES = [STATIC_CACHE, DYNAMIC_CACHE, API_CACHE, IMAGE_CACHE, MAP_CACHE];

const PRECACHE = [
  "/",
  "/home",
  "/explore",
  "/search",
  "/about",
  "/faq",
  "/blog",
  "/manifest.json",
  "/offline.html",
  // Config registry: locale dictionaries (I18nProvider fetches these
  // client-side - precaching stops raw i18n keys leaking while offline).
  "/locales/en.json",
  "/locales/pcm.json",
];
const OFFLINE_FALLBACK = "/offline.html";

const NEVER_CACHE_API = ["/api/auth/", "/api/push/", "/api/otp", "/api/admin/"];
const CACHEABLE_API = [
  // Bare "/api/posts" so query-form URLs ("/api/posts?limit=…", used by
  // profile tabs) match - "/api/posts/" alone never matches via startsWith.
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
  "/api/reviews",
  // Sanitized vector styles (same-origin proxy, long-lived cache headers).
  "/api/maps/style",
  // Platform-tour config (GET-only; the tour runs offline from bundled
  // defaults, this cached copy covers admin overrides while offline).
  "/api/tour",
  // Signed-in / personal surfaces. Purged on logout and identity change via
  // CLEAR_API_CACHE so cached responses cannot leak across users.
  "/api/suggestions",
  "/api/analytics/user",
  "/api/invite",
  "/api/integrations/transact",
];
const MAP_HOSTS = [
  "tiles.openfreemap.org",
  "tile.openstreetmap.org",
  "demotiles.maplibre.org",
  "api.maptiler.com",
];

const LIMITS = { dynamic: 60, api: 80, images: 120, maps: 200 };
const SYNC_TAG = "along-offline-queue";
// Never let a slow network hold a navigation hostage: race the fetch against
// this deadline and fall back to the cached shell when it wins.
const NAV_TIMEOUT_MS = 4500;

const PUSH_DEFAULTS = {
  title: "Along",
  body: "You have a new notification",
  icon: "/icon-192.png",
  badge: "/icon-192.png",
  url: "/notifications",
  tag: "along-notification",
};

function isNeverCacheApi(path) {
  return NEVER_CACHE_API.some((p) => path.startsWith(p));
}
function isCacheableApi(path) {
  if (isNeverCacheApi(path)) return false;
  return CACHEABLE_API.some((p) => path.startsWith(p));
}
function isMapHost(hostname) {
  return MAP_HOSTS.some((h) => hostname === h || hostname.endsWith("." + h));
}

async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      await cache.delete(keys[0]);
      return trimCache(cacheName, maxItems);
    }
  } catch (_) {
    // quota / private-mode - non-critical
  }
}

function offlineJson() {
  return new Response(
    JSON.stringify({
      error: "Offline",
      message: "You are offline. Showing cached content where available.",
      offline: true,
    }),
    { headers: { "Content-Type": "application/json" }, status: 503 }
  );
}

async function broadcast(message) {
  try {
    const list = await clients.matchAll({ includeUncontrolled: true });
    for (const client of list) {
      try {
        client.postMessage(message);
      } catch (_) {}
    }
  } catch (_) {
    // no clients yet (first install) - non-critical
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE.map((url) => cache.add(url).catch(() => {})))
      )
      // No skipWaiting here: a waiting worker must NOT yank a running page.
      // The client prompts the user; their Update tap posts SKIP_WAITING.
      // First installs have no controller, so activate follows immediately.
      .then(() => broadcast({ type: "SW_UPDATE_READY", version: CACHE_VERSION }))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      if ("navigationPreload" in self.registration) {
        try {
          await self.registration.navigationPreload.enable();
        } catch (_) {}
      }
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => !ALL_CACHES.includes(n)).map((n) => caches.delete(n))
      );
      await self.clients.claim();
      await broadcast({ type: "SW_ACTIVATED", version: CACHE_VERSION });
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  const type = typeof data === "string" ? data : data && data.type;
  if (type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (type === "GET_SW_VERSION") {
    try {
      const port = event.ports && event.ports[0];
      if (port) port.postMessage({ type: "SW_VERSION", version: CACHE_VERSION });
      else if (event.source) event.source.postMessage({ type: "SW_VERSION", version: CACHE_VERSION });
    } catch (_) {}
  }
  // Drop personalized API responses on logout / identity change. Best-effort:
  // a missing cache or private-mode failure must never throw.
  if (type === "CLEAR_API_CACHE") {
    event.waitUntil(caches.delete(API_CACHE).catch(() => {}));
    return;
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.protocol === "chrome-extension:") return;

  // Never intercept Next.js internals. Client-side navigations fetch RSC
  // payloads (`?_rsc=`, `Next-Router-*` headers) and build assets under
  // `/_next/`; routing them through the SW added a cache round-trip (and
  // occasionally a stalled wait) in front of every in-app tap. The browser
  // cache handles immutable build assets correctly on its own.
  if (url.pathname.startsWith("/_next/")) return;
  if (
    url.searchParams.has("_rsc") ||
    request.headers.get("RSC") === "1" ||
    request.headers.has("Next-Router-Prefetch") ||
    request.headers.has("Next-Router-State-Tree")
  ) {
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  const isNavigate = request.mode === "navigate";

  // Cross-origin map tiles: stale-while-revalidate, opaque allowed, bounded.
  if (!sameOrigin) {
    if (isMapHost(url.hostname)) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(MAP_CACHE);
          const cached = await cache.match(request);
          const network = fetch(request)
            .then((res) => {
              if (res && (res.ok || res.type === "opaque")) {
                cache.put(request, res.clone()).catch(() => {});
                trimCache(MAP_CACHE, LIMITS.maps);
              }
              return res;
            })
            .catch(() => cached || Response.error());
          return cached || network;
        })()
      );
    }
    return;
  }

  // API: network-first + cache fallback; never cache auth/push/admin.
  if (url.pathname.startsWith("/api/")) {
    if (isNeverCacheApi(url.pathname)) return; // pass through, no caching
    if (!isCacheableApi(url.pathname)) {
      event.respondWith(fetch(request).catch(() => offlineJson()));
      return;
    }
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(request);
          if (res && res.ok) {
            const clone = res.clone();
            const cache = await caches.open(API_CACHE);
            cache.put(request, clone).catch(() => {});
            trimCache(API_CACHE, LIMITS.api);
          }
          return res;
        } catch (_) {
          const cached = await caches.match(request);
          return cached || offlineJson();
        }
      })()
    );
    return;
  }

  // Images: stale-while-revalidate, bounded, SVG placeholder offline.
  if (request.destination === "image") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMAGE_CACHE);
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              cache.put(request, res.clone()).catch(() => {});
              trimCache(IMAGE_CACHE, LIMITS.images);
            }
            return res;
          })
          .catch(
            () =>
              cached ||
              new Response(
                '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#e5e7eb"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#6b7280" font-family="sans-serif">Offline</text></svg>',
                { headers: { "Content-Type": "image/svg+xml" } }
              )
          );
        return cached || network;
      })()
    );
    return;
  }

  // Config registry (locale dictionaries, site config JSON): cache-first.
  // These are versioned content the client must have even on first offline
  // load - without them the UI renders raw i18n keys (e.g. guest.signIn).
  if (url.pathname.startsWith("/locales/")) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) {
          // Revalidate in the background; serve stale instantly while offline.
          fetch(request)
            .then((res) => {
              if (res && res.ok) {
                const cache = caches.open(STATIC_CACHE);
                cache.then((c) => c.put(request, res.clone()).catch(() => {}));
              }
            })
            .catch(() => {});
          return cached;
        }
        try {
          const res = await fetch(request);
          if (res && res.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, res.clone()).catch(() => {});
          }
          return res;
        } catch (_) {
          return new Response("{}", {
            headers: { "Content-Type": "application/json" },
            status: 503,
          });
        }
      })()
    );
    return;
  }

  // Static assets: cache-first.
  if (
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "font"
  ) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const res = await fetch(request);
          if (res && res.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, res.clone()).catch(() => {});
          }
          return res;
        } catch (_) {
          return new Response("Offline", { status: 503 });
        }
      })()
    );
    return;
  }

  // Pages / navigations: network-first (with preload), cache fallback,
  // offline.html fallback for uncached navigations. The cache lookup starts
  // in parallel with the network and the network is bounded by a timeout so
  // a stalled request degrades to the cached shell instead of hanging.
  event.respondWith(
    (async () => {
      const cachedPromise = caches.match(request);
      const networkPromise = (async () => {
        const preload = isNavigate && event.preloadResponse
          ? await event.preloadResponse.catch(() => null)
          : null;
        return preload || (await fetch(request));
      })().then((res) => {
        if (res && res.ok) {
          caches
            .open(DYNAMIC_CACHE)
            .then((cache) => {
              cache.put(request, res.clone()).catch(() => {});
              trimCache(DYNAMIC_CACHE, LIMITS.dynamic);
            })
            .catch(() => {});
        }
        return res;
      });
      // The timeout branch may return before the network settles; keep its
      // rejection handled so it never surfaces as an unhandled promise.
      networkPromise.catch(() => {});
      let timedOut = false;
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          timedOut = true;
          reject(new Error("navigation timeout"));
        }, NAV_TIMEOUT_MS);
      });
      try {
        return await Promise.race([networkPromise, timeoutPromise]);
      } catch (_) {
        const cached = await cachedPromise;
        if (cached) return cached;
        // Only a genuine navigation gets the offline page; a hung request
        // with no cache is still better served by the live network.
        if (timedOut && !isNavigate) {
          try {
            return await networkPromise;
          } catch (__) {
            return new Response("Offline", { status: 503 });
          }
        }
        if (isNavigate) {
          const fallback =
            (await caches.match(OFFLINE_FALLBACK)) ||
            (await caches.match("/offline.html"));
          return fallback || new Response("You are offline", { status: 503 });
        }
        return new Response("Offline", { status: 503 });
      }
    })()
  );
});

// Push - mirrors in-app + emailed notifications. Payload: {title, body, url, tag}.
self.addEventListener("push", (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (_) {
      try {
        data = { body: event.data.text() };
      } catch (_) {}
    }
  }
  const title = data.title || PUSH_DEFAULTS.title;
  const body = data.body || PUSH_DEFAULTS.body;
  const targetUrl = data.url || PUSH_DEFAULTS.url;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: data.icon || PUSH_DEFAULTS.icon,
      badge: data.badge || PUSH_DEFAULTS.badge,
      tag: data.tag || PUSH_DEFAULTS.tag,
      renotify: false,
      vibrate: [200, 100, 200],
      data: { url: targetUrl },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || PUSH_DEFAULTS.url;
  const fullUrl = new URL(targetUrl, self.location.origin).href;
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          try {
            const clientUrl = new URL(client.url);
            const target = new URL(fullUrl);
            if (clientUrl.pathname === target.pathname && "focus" in client) {
              return client.focus();
            }
          } catch (_) {}
        }
        if (clients.openWindow) return clients.openWindow(fullUrl);
      })
  );
});

// Background sync - replays the localStorage offlineQueue shape
// {id, endpoint, method, body, createdAt} with credentials included so auth
// cookies travel with the replayed request. Entries that replay OK are
// removed by the client on next load (server-confirmed via flush response).
self.addEventListener("sync", (event) => {
  if (event.tag !== SYNC_TAG) return;
  event.waitUntil(
    (async () => {
      const clientsList = await clients.matchAll({ includeUncontrolled: true });
      // Ask the foreground page to flush (it owns localStorage access).
      for (const client of clientsList) {
        client.postMessage({ type: "FLUSH_OFFLINE_QUEUE" });
      }
    })()
  );
});
