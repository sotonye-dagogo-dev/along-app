"use client";

import { PWA_SW_MESSAGES } from "@/app/lib/config/pwa";

const API_CACHE_PREFIX = "along-api-";

/**
 * Purge personalized API responses from the service-worker cache.
 *
 * Called on logout and whenever the resolved user identity changes, so a
 * shared device cannot serve one user's cached suggestions, analytics,
 * invite code, or rewards to another. It posts CLEAR_API_CACHE to the
 * controlling worker and also deletes the `along-api-*` cache directly,
 * which covers the window before a worker controls the page. Every step is
 * best-effort and never throws.
 */
export async function purgeApiCache(): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.controller?.postMessage({
        type: PWA_SW_MESSAGES.clearApiCache,
      });
    }
  } catch {
    /* no worker or private mode - ignore */
  }
  try {
    if (typeof caches === "undefined") return;
    const names = await caches.keys();
    await Promise.all(
      names
        .filter((name) => name.startsWith(API_CACHE_PREFIX))
        .map((name) => caches.delete(name).catch(() => false)),
    );
  } catch {
    /* cache storage unavailable - ignore */
  }
}
