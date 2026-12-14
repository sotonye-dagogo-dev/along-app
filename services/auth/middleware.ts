import { NextRequest, NextResponse } from "next/server";
import {
  allowedOrigins,
  applyCorsHeaders,
  isPreflight,
  resolveOrigin,
} from "./lib/cors";

/**
 * Adds the env-driven CORS allowlist to the auth API.
 *
 * Production is expected to keep using the same-origin proxy. This only makes
 * the direct-call fallback safe, so a preview or a subdomain move is a config
 * change (`AUTH_ALLOWED_ORIGINS`) rather than a code change.
 */
export function middleware(request: NextRequest) {
  const origin = resolveOrigin(
    request.headers.get("origin"),
    allowedOrigins()
  );

  if (
    isPreflight(
      request.method,
      request.headers.get("access-control-request-method")
    )
  ) {
    const response = new NextResponse(null, { status: 204 });
    applyCorsHeaders(response.headers, origin);
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,PATCH,DELETE,OPTIONS"
    );
    response.headers.set(
      "Access-Control-Allow-Headers",
      request.headers.get("access-control-request-headers") ??
        "content-type, authorization"
    );
    response.headers.set("Access-Control-Max-Age", "86400");
    return response;
  }

  const response = NextResponse.next();
  applyCorsHeaders(response.headers, origin);
  return response;
}

export const config = {
  matcher: "/api/auth/:path*",
};
