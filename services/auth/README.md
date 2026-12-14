# Along Auth Service

Standalone Next.js app for the password and OTP routes that exceed the
Cloudflare Workers Free 10 ms CPU budget. It deploys on Vercel. The main app
stays on Cloudflare Workers and reaches these routes through the same-origin
`/api/auth/*` proxy.

> Status: route extraction is complete. All password and OTP routes build
> here, and the main app reaches them through the same-origin proxy.

## Why this exists

`bcryptjs` at cost 10 uses about 60 ms CPU per hash or compare. Workers Free
allows 10 ms per request. Rendering changes cannot fix this. Moving only the
hashing routes to a Node runtime fixes it without moving the rest of the app.

## Routes this service will own

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/change-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/forgot-password`
- `POST /api/auth/otp`
- `POST /api/auth/otp/resend`
- `POST, PUT /api/auth/verify-email`
- `POST, PUT /api/auth/change-email`
- `POST /api/auth/link/password`
- Internal `POST /api/internal/resend-verification` for the admin action.

## Routes that stay on Cloudflare

`/api/auth/refresh`, `/api/auth/logout`, `/api/auth/me`,
`/api/auth/link/status`, `/api/auth/google`, and `/api/auth/google/callback`
do no bcrypt work. They stay in the main app and use `jose`.

## Approved decisions

- **Admin resend-verification OTP:** the admin route calls an internal endpoint
  here. The endpoint is protected by `INTERNAL_API_SECRET`. Approved
  2026-12-13.
- **Token library:** keep `jsonwebtoken` here for Phase 1. The main app uses
  `jose`. A cross-issuer test in both directions is mandatory. HS256 claims,
  TTLs, and cookie attributes must match.
- **Client routing:** the browser keeps calling `/api/auth/*` on the main
  origin. A catch-all proxy in the main app forwards only the moved paths to
  `AUTH_SERVICE_URL`. Cookies stay host-only. CORS is not needed on that path.
- **CORS fallback:** the service still ships an env-driven allowlist for
  direct browser calls. Set `AUTH_ALLOWED_ORIGINS` (comma separated) and/or
  `NEXT_PUBLIC_APP_URL`. The app URL origin is merged automatically, localhost
  is always allowed in development, and no production domain is hardcoded.
  Moving to `auth.alongng.com` or a deployment-specific `.vercel.app` URL is a
  config change.
- **Dependency strategy:** self-contained service. Copy the minimal auth
  helpers and the Prisma schema. Add a contract test that compares token
  claims, TTLs, cookie attributes, and OTP key shapes with the main app.
- **Build-time packages are production dependencies.** `typescript`, `prisma`,
  and the type packages must install under `npm ci --omit=dev`, because the
  deploy install skips devDependencies.

## Vercel setup

1. Create a Vercel project whose Root Directory is `services/auth`.
2. Set the same `JWT_SECRET` (or access and refresh secrets) as the main app.
3. Set `DATABASE_URL` and `DIRECT_URL`.
4. Set `INTERNAL_API_SECRET` to a strong random value.
5. Set the Ignored Build Step to skip when `services/auth` did not change.

## Local development

```sh
cd services/auth
cp .env.example .env.local
npm install
npm run dev
```

Then set `AUTH_SERVICE_URL=http://localhost:3001` in the root app `.env.local`.
The root proxy returns a clear 503 when this value is missing.
