/**
 * CORS for the Vercel auth service.
 *
 * The main app normally reaches this service through the same-origin
 * `/api/auth/*` proxy, so CORS is not required for that path. This allowlist
 * keeps the fallback direct-call mode safe: a browser may call the auth host
 * directly (for example while pointing previews at a deployment-specific
 * `.vercel.app` URL) without opening the API to arbitrary origins.
 *
 * Allowed origins come from `AUTH_ALLOWED_ORIGINS` (comma separated). The
 * origin of `NEXT_PUBLIC_APP_URL` is merged in when set, so production only
 * needs the app URL. Localhost defaults exist for development. No production
 * domain is hardcoded here.
 */

const LOCAL_ORIGINS = ["http://localhost:3000", "http://localhost:3001"];

export function parseOrigins(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => value.replace(/\/$/, ""));
}

export function originOf(url: string | undefined): string | null {
  const value = (url ?? "").trim();
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function allowedOrigins(
  env: Record<string, string | undefined> = process.env
): string[] {
  const configured = parseOrigins(env.AUTH_ALLOWED_ORIGINS);
  const appOrigin = originOf(env.NEXT_PUBLIC_APP_URL);
  return Array.from(new Set([...LOCAL_ORIGINS, ...configured, ...(appOrigin ? [appOrigin] : [])]));
}

export function resolveOrigin(
  requestOrigin: string | null,
  allowed: string[]
): string | null {
  if (!requestOrigin) return null;
  return allowed.includes(requestOrigin) ? requestOrigin : null;
}

export function applyCorsHeaders(headers: Headers, origin: string | null): void {
  headers.append("Vary", "Origin");
  if (!origin) return;
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
}

export function isPreflight(
  method: string,
  requestedMethod: string | null
): boolean {
  return method === "OPTIONS" && Boolean(requestedMethod);
}
