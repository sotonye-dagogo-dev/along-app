import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { resolveDatabaseUrl, isProduction } from "@/app/lib/config/env";
import { buildPgAdapterOptions, isSessionModePoolerUrl } from "@/app/lib/config/dbPool";
import { getDbRequestStore } from "@/app/lib/db/requestContext";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let warnedSessionMode = false;

/**
 * True on the Cloudflare Workers runtime. Kept as a diagnostic signal: the
 * per-request client path is selected by the Hyperdrive binding instead.
 */
function isWorkersRuntime(): boolean {
  return typeof (globalThis as { WebSocketPair?: unknown }).WebSocketPair !== "undefined";
}

function createPrismaClient(connectionString?: string): PrismaClient {
  /* eslint-disable @typescript-eslint/no-explicit-any -- runtime constructor options differ per delivery mode (adapter vs accelerateUrl) */
  const dbUrl = (connectionString ?? resolveDatabaseUrl()).trim();

  // Build-time fallback: no DB URL configured (e.g. `next build` on CI without env)
  // Provide a dummy client that will fail only at query time, not at import time.
  if (!dbUrl) {
    const dummyAdapter = new PrismaPg({ connectionString: "postgresql://dummy:dummy@localhost:5432/dummy" });
    return new PrismaClient({ adapter: dummyAdapter } as any);
  }

  // Prisma Accelerate (prisma://) uses accelerateUrl; plain postgres uses adapter
  if (dbUrl.startsWith("prisma://") || dbUrl.startsWith("prisma+postgres://")) {
    return new PrismaClient({ accelerateUrl: dbUrl } as any);
  }

  // Pooler-aware pg options (Sprint 77): small per-instance pool, connect
  // timeout inside the serverless budget, idle release, and prepare:false
  // against transaction-mode Supavisor (prepared statements break there).
  const poolOptions = buildPgAdapterOptions(dbUrl);
  if (connectionString && isWorkersRuntime()) {
    // Per-request client behind Hyperdrive: `max: 1` avoids a second
    // concurrent socket while the request is in flight (Hyperdrive owns the
    // real pool), and a short idle timeout releases it promptly.
    poolOptions.max = 1;
    poolOptions.idleTimeoutMillis = Math.min(poolOptions.idleTimeoutMillis, 1_000);
  }
  const adapter = new PrismaPg(poolOptions);

  // One-time production signal: a session-mode pooler caps concurrent clients
  // at the dashboard Pool Size (EMAXCONNSESSION under serverless fan-out).
  // DATABASE_URL (transaction mode, port 6543) is the runtime URL per
  // .env.example - this warn makes a mis-set Vercel var obvious in logs.
  if (isProduction() && !warnedSessionMode && isSessionModePoolerUrl(dbUrl)) {
    warnedSessionMode = true;
    console.warn(
      "[prisma] runtime resolved a SESSION-mode pooler URL. Serverless runtimes should use " +
        "DATABASE_URL (transaction mode, port 6543); DIRECT_URL is for migrations only. " +
        "See .env.example and app/lib/config/dbPool.ts."
    );
  }

  return new PrismaClient({ adapter } as any);
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

/**
 * Resolve the Prisma client for the current execution context.
 *
 * - Hyperdrive-backed Workers requests: one client per request, created
 *   lazily on first query and never shared across requests.
 * - Everything else (no Hyperdrive, Next dev, Vercel, build): the module
 *   singleton, so raw-TCP connections are reused instead of reopened.
 */
function currentPrismaClient(): PrismaClient {
  const store = getDbRequestStore();
  if (store?.connectionString) {
    const existing = store.client as PrismaClient | undefined;
    if (existing) return existing;
    const client = createPrismaClient(store.connectionString);
    store.client = client;
    store.disconnect = () => client.$disconnect();
    return client;
  }
  return (globalForPrisma.prisma ??= createPrismaClient());
}

// Cache the singleton on globalThis in EVERY environment (not just dev): a
// second module copy (route-split chunks, dual ESM/CJS evaluation) would
// otherwise open a second pg pool against the same database - multiplying
// connections per warm instance, which is exactly the EMAXCONNSESSION class.
// In Workers the getter above bypasses this singleton per request.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = currentPrismaClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
  set(_target, property, value) {
    const client = currentPrismaClient();
    return Reflect.set(client, property, value, client);
  },
});
