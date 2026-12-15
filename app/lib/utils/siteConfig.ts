import { prisma } from "@/app/lib/db/prisma";
import { redis } from "@/app/lib/db/redis";
import { CACHE_TTL, CACHE_KEYS } from "@/app/lib/config/cache";

/**
 * Read result with the source that answered. `default` means the row is
 * genuinely absent (or invalid) - not that the database was unreachable.
 */
export interface SiteConfigRead<T> {
  value: T;
  source: "cache" | "database" | "default";
}

/**
 * Strict variant used by `/api/site-config`: it throws when both the cache and
 * the database fail, so the caller can return a retryable error instead of
 * silently publishing a default that may contradict the DB. A missing row is
 * still a valid `default` result.
 */
export async function readSiteConfig<T>(
  key: string,
  defaultValue: T,
): Promise<SiteConfigRead<T>> {
  const cacheKey = CACHE_KEYS.siteConfig(key);
  try {
    const cached = await redis.get<string>(cacheKey);
    if (cached) {
      return { value: JSON.parse(cached) as T, source: "cache" };
    }
  } catch {
    /* cache is best-effort - the database is the source of truth */
  }

  try {
    const entry = await prisma.siteConfig.findUnique({ where: { key } });
    if (entry && entry.value !== null && entry.value !== undefined) {
      const value = entry.value as T;
      void redis
        .set(cacheKey, JSON.stringify(value), { ex: CACHE_TTL.siteConfig })
        .catch(() => undefined);
      return { value, source: "database" };
    }
  } catch (error) {
    // Never include the value or connection string in the log; the key plus
    // the driver message is enough to diagnose an outage from `wrangler tail`.
    console.warn(
      "[siteConfig] database read failed",
      key,
      error instanceof Error ? error.message : "unknown error",
    );
    throw new Error(`siteConfig read failed for "${key}"`);
  }

  return { value: defaultValue, source: "default" };
}

/**
 * Lenient variant for callers that must degrade rather than fail (blog store,
 * middleware-adjacent reads). Never throws: an outage returns the caller's
 * default. Use `readSiteConfig` when the caller can surface a retry.
 */
export async function getSiteConfig<T>(key: string, defaultValue: T): Promise<T> {
  try {
    return (await readSiteConfig(key, defaultValue)).value;
  } catch {
    return defaultValue;
  }
}
