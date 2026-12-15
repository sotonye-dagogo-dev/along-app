/**
 * @jest-environment node
 *
 * Cross-issuer token parity for the Sprint 96 auth split.
 *
 * The Vercel auth service keeps `jsonwebtoken`; the main Cloudflare app uses
 * `jose`. Both must emit and accept standard HS256 tokens with identical
 * claims, secrets, and TTLs, in both directions.
 */
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { jwtVerify, SignJWT } from "jose";
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "@/app/lib/utils/auth";
import {
  AUTH_SESSION_CONFIG,
  REFRESH_REMEMBER_CLAIM,
} from "@/app/lib/config/authSession";

const root = process.cwd();
const accessSecret =
  process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || "dev-jwt-secret";
const refreshSecret =
  process.env.JWT_REFRESH_SECRET ||
  process.env.JWT_SECRET ||
  process.env.JWT_ACCESS_SECRET ||
  "dev-refresh-secret";
const accessKey = new TextEncoder().encode(accessSecret);
const refreshKey = new TextEncoder().encode(refreshSecret);

function ttlSeconds(token: string): number {
  const { iat, exp } = jwt.decode(token) as { iat: number; exp: number };
  return exp - iat;
}

describe("cross-issuer JWT parity", () => {
  const payload = { userId: "cross-issuer-user", role: "USER" };

  it("accepts a jsonwebtoken access token with jose", async () => {
    const token = jwt.sign(payload, accessSecret, {
      expiresIn: AUTH_SESSION_CONFIG.accessTtl.default,
    });
    const { payload: claims } = await jwtVerify(token, accessKey);
    expect(claims.userId).toBe(payload.userId);
    expect(claims.role).toBe(payload.role);
  });

  it("accepts a jose access token with jsonwebtoken", async () => {
    const token = await signAccessToken(payload, false);
    const claims = jwt.verify(token, accessSecret) as typeof payload;
    expect(claims.userId).toBe(payload.userId);
    expect(claims.role).toBe(payload.role);
    expect(ttlSeconds(token)).toBe(3600);
  });

  it("keeps the remember-me claim and 30d TTL on refresh tokens in both directions", async () => {
    const fromNode = jwt.sign(
      { ...payload, [REFRESH_REMEMBER_CLAIM]: true },
      refreshSecret,
      { expiresIn: AUTH_SESSION_CONFIG.refreshTtl.remember }
    );
    const verifiedByJose = await verifyRefreshToken(fromNode);
    expect(verifiedByJose.userId).toBe(payload.userId);
    expect(verifiedByJose[REFRESH_REMEMBER_CLAIM]).toBe(true);

    const fromJose = await signRefreshToken(payload, true);
    const verifiedByNode = jwt.verify(fromJose, refreshSecret) as {
      userId: string;
      role: string;
      rm?: boolean;
    };
    expect(verifiedByNode.userId).toBe(payload.userId);
    expect(verifiedByNode.role).toBe(payload.role);
    expect(verifiedByNode.rm).toBe(true);
    expect(ttlSeconds(fromJose)).toBe(30 * 24 * 3600);
  });

  it("mints HS256 tokens on both sides", async () => {
    const nodeToken = jwt.sign(payload, accessSecret, { expiresIn: "1h" });
    const joseToken = await signAccessToken(payload, false);
    expect(JSON.parse(Buffer.from(nodeToken.split(".")[0], "base64url").toString())).toMatchObject({ alg: "HS256" });
    expect(JSON.parse(Buffer.from(joseToken.split(".")[0], "base64url").toString())).toMatchObject({ alg: "HS256" });
    expect(await verifyAccessToken(nodeToken)).toMatchObject(payload);
  });

  it("rejects a token signed with a different secret", async () => {
    const token = jwt.sign(payload, "some-other-secret", { expiresIn: "1h" });
    await expect(verifyAccessToken(token)).rejects.toBeTruthy();
  });
});

describe("auth service contract copies", () => {
  function read(rel: string): string {
    return fs.readFileSync(path.join(root, rel), "utf8");
  }

  it("keeps session, cookie, and security policy files byte-identical", () => {
    const files = [
      "lib/config/authSession.ts",
      "lib/utils/cookies.ts",
      "lib/utils/security.ts",
      "lib/config/rateLimits.ts",
      "lib/schemas/auth.ts",
      "lib/services/otpStore.ts",
      "lib/services/resetTokenStore.ts",
      "lib/services/emailOtpStore.ts",
    ];
    for (const rel of files) {
      expect(read(`services/auth/${rel}`)).toBe(read(`app/${rel}`));
    }
  });

  it("keeps the Prisma schema copy identical to the root schema (models only)", () => {
    // The generator blocks intentionally differ by deployment target: the
    // Cloudflare Worker needs runtime="cloudflare" for static WASM, while the
    // Vercel/Node auth service keeps the Node runtime. Everything from the
    // datasource and models onward must stay byte-identical.
    const stripGenerator = (schema: string): string =>
      schema.replace(/\r\n/g, "\n").replace(/generator client \{[\s\S]*?\}\n/, "");
    expect(stripGenerator(read("services/auth/prisma/schema.prisma"))).toBe(
      stripGenerator(read("prisma/schema.prisma"))
    );
    expect(read("prisma/schema.prisma")).toMatch(
      /runtime\s*=\s*["']cloudflare["']/
    );
    expect(read("services/auth/prisma/schema.prisma")).not.toMatch(
      /runtime\s*=\s*["']cloudflare["']/
    );
  });

  it("uses jose in the main app and jsonwebtoken in the Vercel service", () => {
    expect(read("app/lib/utils/auth.ts")).toMatch(/from ["']jose(\/[^"']*)?["']/);
    expect(read("app/lib/utils/auth.ts")).not.toMatch(/from ["']jsonwebtoken["']/);
    expect(read("services/auth/lib/utils/auth.ts")).toMatch(
      /from ["']jsonwebtoken["']/
    );
  });

  it("keeps the same OTP and reset-token key shapes", () => {
    const service = read("services/auth/lib/services/otpStore.ts");
    const rootStore = read("app/lib/services/otpStore.ts");
    for (const source of [service, rootStore]) {
      expect(source).toContain("reset:");
      expect(source).toContain("otp:");
    }
    const rootEmailOtp = read("app/lib/services/emailOtpStore.ts");
    const serviceEmailOtp = read("services/auth/lib/services/emailOtpStore.ts");
    expect(serviceEmailOtp).toBe(rootEmailOtp);
  });
});
