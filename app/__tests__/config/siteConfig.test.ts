/**
 * @jest-environment node
 *
 * Site-config read semantics:
 * - cache hit short-circuits the DB,
 * - DB read warms the cache (a failing cache write never fails the read),
 * - absent row returns the caller's default with source "default",
 * - unreachable DB (and cache) throws in the strict reader so
 *   /api/site-config can answer 503 instead of publishing a wrong default,
 * - the lenient reader still degrades for non-critical callers.
 */
const mockGet = jest.fn();
const mockSet = jest.fn();
const mockFindUnique = jest.fn();

jest.mock("@/app/lib/db/redis", () => ({
  redis: {
    get: (...args: unknown[]) => mockGet(...args),
    set: (...args: unknown[]) => mockSet(...args),
  },
}));

jest.mock("@/app/lib/db/prisma", () => ({
  prisma: {
    siteConfig: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}));

import { getSiteConfig, readSiteConfig } from "@/app/lib/utils/siteConfig";

beforeEach(() => {
  jest.clearAllMocks();
  mockSet.mockResolvedValue("OK");
});

describe("readSiteConfig", () => {
  it("returns a cache hit without querying the database", async () => {
    mockGet.mockResolvedValue(JSON.stringify(true));
    await expect(readSiteConfig("maintenanceMode", false)).resolves.toEqual({
      value: true,
      source: "cache",
    });
    expect(mockFindUnique).not.toHaveBeenCalled();
  });

  it("reads the database on a cache miss and warms the cache", async () => {
    mockGet.mockResolvedValue(null);
    mockFindUnique.mockResolvedValue({ key: "maintenanceMode", value: true });
    await expect(readSiteConfig("maintenanceMode", false)).resolves.toEqual({
      value: true,
      source: "database",
    });
    expect(mockSet).toHaveBeenCalledWith(
      "siteConfig:maintenanceMode",
      "true",
      expect.objectContaining({ ex: expect.any(Number) }),
    );
  });

  it("ignores a failing cache write and still returns the DB value", async () => {
    mockGet.mockResolvedValue(null);
    mockSet.mockRejectedValue(new Error("Unable to parse response body: error code: 1016"));
    mockFindUnique.mockResolvedValue({ key: "maintenanceMode", value: true });
    await expect(readSiteConfig("maintenanceMode", false)).resolves.toEqual({
      value: true,
      source: "database",
    });
  });

  it("returns the supplied default when the row is absent", async () => {
    mockGet.mockResolvedValue(null);
    mockFindUnique.mockResolvedValue(null);
    await expect(readSiteConfig("maintenanceMode", true)).resolves.toEqual({
      value: true,
      source: "default",
    });
  });

  it("throws when the cache and the database are both unreachable", async () => {
    mockGet.mockRejectedValue(new Error("redis down"));
    mockFindUnique.mockRejectedValue(new Error("timeout exceeded when trying to connect"));
    await expect(readSiteConfig("maintenanceMode", true)).rejects.toThrow(
      'siteConfig read failed for "maintenanceMode"',
    );
  });

  it("getSiteConfig stays lenient and falls back on outage", async () => {
    mockGet.mockRejectedValue(new Error("redis down"));
    mockFindUnique.mockRejectedValue(new Error("timeout exceeded when trying to connect"));
    await expect(getSiteConfig("maintenanceMode", true)).resolves.toBe(true);
  });
});
