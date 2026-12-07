# External Providers: Timeouts, Env Capture, Upload Limits & Error Leakage

- **Source Project(s):** `along-app`, `crelab`, `harvesthub-reboot`, `signature-app`, `convorchestrate`
- **Keywords:** Redis timeout, ENOTFOUND, Resend false positive, Cloudinary PDF, QStash double consume, env undefined, backend URL leaked, parseMetaError

## Symptom

1. Auth/hot-path routes return `504` after hanging 5–10s on DNS/fetch to a deprovisioned or misnamed Redis env var (`REDIS_URL` vs `UPSTASH_REDIS_REST_URL`).
2. Password-reset or notification endpoints return `{ ok: true }` even when the email provider rejected or failed delivery (fire-and-forget `.catch()`).
3. Document uploaders accept images but reject PDFs/non-images with a generic `"Internal server error"`.
4. Webhook workers crash reading `req.json()` after signature verification already consumed `req.text()`, or `try/catch` inside `parseError()` catches its own custom error and downgrades it to a generic HTTP error.
5. Frontend error banners display internal backend URLs (`Http failure response for https://.../api/...: 0 Unknown Error`).

## Root Cause

1. Third-party clients (`Redis`, `Cloudinary`, `Resend`) instantiated eagerly at module load with `process.env.X!` non-null assertions and zero `Promise.race` / `AbortController` timeouts.
2. Upload wrappers hardcoded `resource_type: 'image'` and swallowed provider error details.
3. Request body streams consumed twice; error parsers wrapped `throw new CustomError()` inside the same `try` block as `JSON.parse()`.
4. Client error helpers surfaced raw framework `err.message` strings containing internal/backend URLs.

## Fix

1. Instantiate integration clients lazily at call time with explicit env validation (`isConfigured()`), `AbortController` / `Promise.race` timeouts (1.2–2s for non-critical cache/Redis, failing open to DB/memory), and graceful degradation.
2. Await critical transactional emails and check provider response status/ID before returning success (never fire-and-forget password resets or security emails).
3. Map MIME types dynamically in upload wrappers (`image/*` -> `image`, `application/pdf` -> `image`/`raw` per provider, `video/*` -> `video`, others -> `raw`) and return descriptive 400 validation errors.
4. Read `rawBody = await req.text()` once and `JSON.parse(rawBody)` for both signature check and payload parsing; re-throw known custom error instances inside catch blocks.
5. Sanitize all client-facing error messages through a shared mapper that strips raw URLs/stack traces.

## How to Verify

- Point Redis env var to an invalid host and verify the route completes within `<2s` via fallback instead of timing out at `10s`.
- Upload both a PNG and a PDF, and verify descriptive 400 errors on oversized/unsupported files.

## Prevention

- Isolate every external SDK inside `integrations/<service>/` with lazy config checks, explicit timeouts, and mapped error types (per engineering principle §17).
