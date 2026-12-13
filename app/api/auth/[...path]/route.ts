import { NextRequest, NextResponse } from "next/server";

/**
 * Same-origin proxy for the auth routes that run on the Vercel auth service.
 *
 * The browser keeps calling `/api/auth/*` on the main origin, so host-only
 * cookies, CORS, and client code stay unchanged. Static routes that stay on
 * Cloudflare (refresh, logout, me, google, link/status) win over this
 * catch-all and never reach here.
 *
 * `AUTH_SERVICE_URL` is server-only. When it is missing, the proxy fails
 * clearly instead of silently hashing passwords on the Workers runtime.
 */

export const dynamic = "force-dynamic";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
  "content-encoding",
]);

function authServiceBase(): string | null {
  const raw = (process.env.AUTH_SERVICE_URL ?? "").trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

function copyRequestHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (HOP_BY_HOP.has(key.toLowerCase())) return;
    headers.set(key, value);
  });
  return headers;
}

function copyResponseHeaders(response: Response): Headers {
  const headers = new Headers();
  response.headers.forEach((value, key) => {
    if (HOP_BY_HOP.has(key.toLowerCase())) return;
    if (key.toLowerCase() === "set-cookie") return;
    headers.set(key, value);
  });
  const cookies = response.headers.getSetCookie?.() ?? [];
  for (const cookie of cookies) headers.append("set-cookie", cookie);
  return headers;
}

async function forward(request: NextRequest, method: string): Promise<Response> {
  const base = authServiceBase();
  if (!base) {
    return NextResponse.json(
      { error: "Auth service is not configured. Set AUTH_SERVICE_URL." },
      { status: 503 }
    );
  }

  const path = request.nextUrl.pathname.replace(/^\/api\/auth\/?/, "");
  const target = `${base}/api/auth/${path}${request.nextUrl.search}`;
  const init: RequestInit = {
    method,
    headers: copyRequestHeaders(request),
    redirect: "manual",
    cache: "no-store",
  };
  if (method !== "GET" && method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, init);
  } catch {
    return NextResponse.json(
      { error: "Auth service is unavailable. Please try again." },
      { status: 503 }
    );
  }

  const body =
    method === "HEAD" ? null : await upstream.arrayBuffer();
  return new Response(body, {
    status: upstream.status,
    headers: copyResponseHeaders(upstream),
  });
}

export async function GET(request: NextRequest) {
  return forward(request, "GET");
}
export async function POST(request: NextRequest) {
  return forward(request, "POST");
}
export async function PUT(request: NextRequest) {
  return forward(request, "PUT");
}
export async function PATCH(request: NextRequest) {
  return forward(request, "PATCH");
}
export async function DELETE(request: NextRequest) {
  return forward(request, "DELETE");
}
export async function OPTIONS(request: NextRequest) {
  return forward(request, "OPTIONS");
}
