import { NextResponse } from "next/server";
import { readSiteConfig } from "@/app/lib/utils/siteConfig";
import {
  SITE_NOTICE_CONFIG,
  normalizeMaintenanceFlag,
  normalizeAnnouncementText,
  normalizeAnnouncements,
} from "@/app/lib/config/siteNotice";
import {
  PUBLIC_READ_CACHE_CONFIG,
  publicReadCacheControl,
} from "@/app/lib/config/performance";

export const dynamic = "force-dynamic";

/**
 * Public site-notice surface - `{ maintenanceMode, refreshNotice,
 * announcementBanner, announcements }`.
 *
 * Consumed by the `<SiteNotices />` banner island (mount + online/focus +
 * interval). Deliberately unauthenticated and shape-stable: guests, the
 * service worker (`/api/site-config` is on the PWA cacheable list), and any
 * future consumer can rely on it. `no-store` so an admin toggle lands on the
 * next poll instead of a stale cache window.
 *
 * Failure semantics: when the cache AND the database are both unreachable the
 * route answers `503` instead of publishing a default. A default
 * `maintenanceMode: false` would silently tell every client the platform is
 * open while the DB may say otherwise; a non-2xx lets `<SiteNotices />` keep
 * its last-known strips and retry on the next poll.
 */
export async function GET() {
  try {
    const [maintenanceRaw, announcementRaw, refreshRaw, announcementsRaw] =
      await Promise.all([
        readSiteConfig<unknown>(
          SITE_NOTICE_CONFIG.siteConfigKeys.maintenance,
          SITE_NOTICE_CONFIG.defaults.maintenance,
        ),
        readSiteConfig<unknown>(SITE_NOTICE_CONFIG.siteConfigKeys.announcement, ""),
        readSiteConfig<unknown>(
          SITE_NOTICE_CONFIG.siteConfigKeys.refresh,
          SITE_NOTICE_CONFIG.defaults.refresh,
        ),
        readSiteConfig<unknown>(
          SITE_NOTICE_CONFIG.siteConfigKeys.announcements,
          SITE_NOTICE_CONFIG.defaults.announcements,
        ),
      ]);
    return NextResponse.json(
      {
        maintenanceMode: normalizeMaintenanceFlag(maintenanceRaw.value),
        refreshNotice: normalizeMaintenanceFlag(refreshRaw.value),
        announcementBanner: normalizeAnnouncementText(announcementRaw.value),
        announcements: normalizeAnnouncements(announcementsRaw.value),
      },
      {
        status: 200,
        headers: {
          // Public read polled by every client - let the Vercel edge absorb
          // the 60s cadence (short window keeps admin toggles prompt). The
          // failure branch below stays no-store so outages are never cached.
          "Cache-Control": publicReadCacheControl(PUBLIC_READ_CACHE_CONFIG.siteConfig),
        },
      },
    );
  } catch {
    // Cache + DB both unavailable: never publish a default that may
    // contradict the stored maintenance flag.
    return NextResponse.json(
      { error: "site_config_unavailable" },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": SITE_NOTICE_CONFIG.enforcement.retryAfterSeconds,
        },
      },
    );
  }
}
