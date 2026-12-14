import { jwtVerify } from "jose/jwt/verify";
import { SignJWT } from "jose/jwt/sign";
import { prisma } from "@/app/lib/db/prisma";
import { cookies } from "next/headers";
import {
  AUTH_SESSION_CONFIG,
  REFRESH_REMEMBER_CLAIM,
} from "@/app/lib/config/authSession";

/**
 * JWT signing and verification for the main app.
 *
 * Uses `jose`, which runs on both Node and the Cloudflare Workers runtime.
 * The auth service on Vercel uses `jsonwebtoken`. Both emit standard HS256
 * tokens with the same claims, secrets, and TTLs, so tokens verify across
 * services. The cross-issuer parity test guards that contract.
 */

function resolveSecret(envKey: string, fallbacks: string[], devDefault: string): string {
  const val = (process.env[envKey] as string | undefined) || fallbacks.map((k) => process.env[k] as string | undefined).find(Boolean);
  if (!val && process.env.NODE_ENV === "production") {
    console.error(`${envKey} missing in production - using insecure fallback. Set ${envKey} env var.`);
  }
  return val || devDefault;
}

const JWT_SECRET = resolveSecret("JWT_SECRET", ["JWT_ACCESS_SECRET"], "dev-jwt-secret");
// Do not expose JWT via NEXT_PUBLIC_*; warn if present to prevent secret leak
if (process.env.NEXT_PUBLIC_JWT_SECRET && process.env.NODE_ENV === "production") {
  console.warn("NEXT_PUBLIC_JWT_SECRET is set - this exposes JWT secret to the client. Remove it.");
}
const JWT_REFRESH_SECRET = resolveSecret("JWT_REFRESH_SECRET", ["JWT_SECRET", "JWT_ACCESS_SECRET"], "dev-refresh-secret");

const ACCESS_KEY = new TextEncoder().encode(JWT_SECRET);
const REFRESH_KEY = new TextEncoder().encode(JWT_REFRESH_SECRET);

interface JwtPayload {
  userId: string;
  role: string;
  /**
   * remember-me claim - embedded on the REFRESH token only, so the flag
   * survives token refresh (it was previously dropped, silently downgrading
   * remember-me sessions to the 1h/7d defaults after the first refresh).
   * Absent on legacy tokens (pre-deploy) - callers treat undefined as
   * "unknown, keep current cookie lifetime".
   */
  [REFRESH_REMEMBER_CLAIM]?: boolean;
}

function payloadFromClaims(claims: Record<string, unknown>): JwtPayload {
  return claims as unknown as JwtPayload;
}

export async function signAccessToken(payload: JwtPayload, rememberMe?: boolean): Promise<string> {
  const { accessTtl } = AUTH_SESSION_CONFIG;
  return new SignJWT({ userId: payload.userId, role: payload.role })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? accessTtl.remember : accessTtl.default)
    .sign(ACCESS_KEY);
}

export async function signRefreshToken(payload: JwtPayload, rememberMe?: boolean): Promise<string> {
  const { refreshTtl } = AUTH_SESSION_CONFIG;
  // Always embed an explicit boolean so refresh can distinguish
  // "remember-me off" (false) from "legacy token issued before this claim
  // existed" (undefined) - the latter keeps its existing cookie lifetime.
  return new SignJWT({
    userId: payload.userId,
    role: payload.role,
    [REFRESH_REMEMBER_CLAIM]: rememberMe === true,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? refreshTtl.remember : refreshTtl.default)
    .sign(REFRESH_KEY);
}

export async function verifyAccessToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, ACCESS_KEY, { algorithms: ["HS256"] });
  return payloadFromClaims(payload as Record<string, unknown>);
}

export async function verifyRefreshToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, REFRESH_KEY, { algorithms: ["HS256"] });
  return payloadFromClaims(payload as Record<string, unknown>);
}

export async function getUserFromRequest(): Promise<Record<string, unknown> | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;
    if (!token) return null;

    const payload = await verifyAccessToken(token);
    if (!payload?.userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        userName: true,
        firstName: true,
        lastName: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        verified: true,
        role: true,
        rewardPoints: true,
        rewardTier: true,
        inviteCode: true,
        invitedById: true,
        googleId: true,
        avatarConfig: true,
        lastKnownLat: true,
        lastKnownLng: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}
