/**
 * Request-scoped database context for the Cloudflare Workers runtime.
 *
 * When a Hyperdrive binding is configured, each request gets its own Prisma
 * client pointed at the Hyperdrive connection string. Hyperdrive keeps the
 * real database connections warm, so creating a client per request is cheap,
 * and no request can inherit a socket opened by an earlier request (Workers
 * scope outbound sockets to the request that created them).
 *
 * Without Hyperdrive the store stays empty and `app/lib/db/prisma.ts` keeps
 * its module-level singleton, because opening a fresh raw TCP connection to
 * the database on every request is exactly the failure mode being fixed.
 *
 * Next.js dev / Vercel / build never enter this store.
 *
 * Runtime-safe: only `node:async_hooks` (available under `nodejs_compat`).
 */

import { AsyncLocalStorage } from "node:async_hooks";

/** Env subset the worker entry sees (bindings + text vars + secrets). */
export interface WorkerDbEnv {
  /** Hyperdrive binding, when configured. Preferred over the raw URL. */
  HYPERDRIVE?: { connectionString?: string };
  /** Raw Postgres URL (local/dev fallback; Workers use Hyperdrive). */
  DATABASE_URL?: string;
}

export interface DbRequestStore {
  /** Hyperdrive connection string for this request, if configured. */
  connectionString?: string;
  /** Prisma client created for this request (typed as unknown to avoid a cycle). */
  client?: unknown;
  /** Closes this request's client; registered by `prisma.ts`. */
  disconnect?: () => Promise<void>;
}

/**
 * OpenNext prebundles the server (`server-functions/default/handler.mjs`)
 * separately from the Worker entry (`worker.ts`), so this module can be
 * evaluated twice in one isolate. A module-scoped AsyncLocalStorage would give
 * the Worker wrapper and the Prisma client two different maps, and Prisma
 * would never see the request store (falling back to the raw-TCP singleton).
 * Keep the single storage instance on globalThis so every bundled copy shares
 * it.
 */
interface GlobalWithDbStorage {
  __alongDbRequestStorage?: AsyncLocalStorage<DbRequestStore>;
}

function getStorage(): AsyncLocalStorage<DbRequestStore> {
  const g = globalThis as typeof globalThis & GlobalWithDbStorage;
  if (!g.__alongDbRequestStorage) {
    g.__alongDbRequestStorage = new AsyncLocalStorage<DbRequestStore>();
  }
  return g.__alongDbRequestStorage;
}

/** Current request store, or undefined outside the Workers entrypoint. */
export function getDbRequestStore(): DbRequestStore | undefined {
  return getStorage().getStore();
}

/**
 * Resolve the per-request connection string. Only Hyperdrive qualifies: a raw
 * `DATABASE_URL` keeps the module singleton so connections can be reused.
 */
export function resolveWorkerConnectionString(env: WorkerDbEnv): string | undefined {
  const hyperdrive = (env.HYPERDRIVE?.connectionString ?? "").trim();
  return hyperdrive || undefined;
}

/** Run `fn` inside a fresh request-scoped DB store. */
export function runWithDbRequest<T>(
  env: WorkerDbEnv,
  fn: (close: () => Promise<void>) => Promise<T>,
): Promise<T> {
  const store: DbRequestStore = {
    connectionString: resolveWorkerConnectionString(env),
  };
  return getStorage().run(store, () => fn(() => disconnectStore(store)));
}

async function disconnectStore(store: DbRequestStore | undefined): Promise<void> {
  if (!store?.disconnect) return;
  const close = store.disconnect;
  store.disconnect = undefined;
  store.client = undefined;
  await close();
}

/**
 * Disconnect the request's client, if one was created. Prefer the `close`
 * handle passed by `runWithDbRequest` when the work continues in a callback
 * (for example after a streaming response finishes).
 */
export async function disconnectDbRequest(): Promise<void> {
  await disconnectStore(getStorage().getStore());
}
