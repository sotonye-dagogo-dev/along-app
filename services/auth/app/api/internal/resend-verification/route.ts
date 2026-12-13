import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/db/prisma";
import { hashPassword } from "@/app/lib/utils/security";
import { setOtp } from "@/app/lib/services/otpStore";
import {
  storeEmailOtpDb,
  EMAIL_OTP_PURPOSES,
} from "@/app/lib/services/emailOtpStore";
import { sendVerifyEmail } from "@/app/lib/services/emailService";
import { createNotification } from "@/app/lib/services/notificationService";
import { AUTH_VERIFICATION_CONFIG } from "@/app/lib/config/authVerification";
import { getAppUrl } from "@/app/lib/config/env";

export const maxDuration = 30;
export const dynamic = "force-dynamic";

function secretMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface Body {
  userIds?: unknown;
  actorId?: unknown;
}

/**
 * Internal admin action: resend an email-verification OTP to one or more
 * unverified users. Protected by INTERNAL_API_SECRET. The main app calls this
 * so bcrypt never runs on the Workers Free runtime.
 */
export async function POST(request: NextRequest) {
  const expected = (process.env.INTERNAL_API_SECRET ?? "").trim();
  if (!expected) {
    return NextResponse.json(
      { error: "INTERNAL_API_SECRET is not configured" },
      { status: 503 }
    );
  }
  const provided =
    request.headers.get("x-internal-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    null;
  if (!secretMatches(provided, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const userIds = Array.isArray(body.userIds)
    ? [...new Set(body.userIds.filter((v): v is string => typeof v === "string" && v.length > 0))]
    : [];
  const actorId = typeof body.actorId === "string" ? body.actorId : "";
  if (userIds.length === 0) {
    return NextResponse.json({ error: "userIds is required" }, { status: 400 });
  }

  const appUrl = getAppUrl();
  let emailed = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const id of userIds) {
    try {
      const target = await prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true, firstName: true, verified: true },
      });
      if (!target) {
        errors.push(`${id}: not found`);
        continue;
      }
      if (target.verified) {
        skipped += 1;
        continue;
      }
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const normalizedTargetEmail = target.email.trim().toLowerCase();
      const otpHash = await hashPassword(otp);
      await setOtp(
        `otp:${normalizedTargetEmail}`,
        otpHash,
        AUTH_VERIFICATION_CONFIG.otpTtlSeconds
      );
      try {
        await storeEmailOtpDb(
          normalizedTargetEmail,
          otpHash,
          EMAIL_OTP_PURPOSES.verify,
          AUTH_VERIFICATION_CONFIG.otpTtlSeconds
        );
      } catch {
        /* the Redis/memory path still covers verification */
      }
      try {
        const r = await sendVerifyEmail(
          target.email,
          target.firstName || "traveller",
          otp,
          `${appUrl}/verify-email?email=${encodeURIComponent(target.email)}`
        );
        if (r.sent) {
          emailed += 1;
          if (actorId) {
            try {
              await createNotification({
                type: "VERIFIED",
                actorId,
                message: "An admin re-sent your verification code. Use the newest email.",
                recipientIds: [target.id],
              });
            } catch {
              /* non-critical */
            }
          }
        } else {
          errors.push(`${target.email}: ${r.reason ?? "send failed"}`);
        }
      } catch {
        errors.push(`${target.email}: send error`);
      }
    } catch {
      errors.push(`${id}: failed`);
    }
  }

  return NextResponse.json({ emailed, skipped, errors }, { status: 200 });
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}

export const runtime = "nodejs";
