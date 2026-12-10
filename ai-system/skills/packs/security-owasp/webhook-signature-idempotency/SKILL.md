---
name: webhook-signature-idempotency
trigger: Building payment callbacks, external webhooks, or URL-fetching endpoints
---

# Webhook Signature, Idempotency & Input Boundary

> **Overview:** Prevents forged webhooks, duplicate financial/email side effects, and SSRF/URL leakage.

## When to Self-Invoke
- Adding webhook endpoints, checkout verification, or user-supplied URL/file handling.

## How to Apply
1. Verify webhook HMAC signatures using constant-time comparison over the exact raw request bytes before parsing JSON.
2. Enforce idempotency via unique provider event/reference keys in a DB transaction; never mark payments complete from client callbacks alone.
3. Validate user-supplied external URLs (`https:` allowlist, block private/link-local IPs if server-fetched) and sanitize internal URLs/stack traces out of client error messages.

## Contract
- Guarantees constant-time raw-body HMAC verification, DB-enforced idempotency, and sanitized error output.
- Does NOT confirm payments from unverified client callbacks or expose internal service URLs in errors.
