# Payments, Webhooks & Idempotency Failures

- **Source Project(s):** `crelab`, `bed-ch`, `nld`, `harvesthub-reboot`
- **Keywords:** PaystackPop, false confirmation, kobo, Naira, webhook 401, webhook 403, duplicate grants, double charge, checkout

## Symptom

1. Checkout displays `"Booking Confirmed"` / `"Order Placed"` immediately with no payment modal or charge (`PaystackPop` undefined or empty `catch {}` swallowing failures).
2. Amounts displayed or charged are off by `100x` (e.g., ₦65 charged as ₦6,500 or displayed ×100 too high).
3. Payment webhook returns `400`/`401`/`403`, leaving orders `pending` after money was captured, OR provider retries send duplicate access emails / duplicate `access_grant` / duplicate booking rows.
4. Split-payment / subaccount fee deductions silently route 100% to provider without deducting platform fee.

## Root Cause

1. Client popup script (`inline.js`) was never loaded or popup event handlers (`onSuccess`/`onClose`) were registered *after* triggering `resume()`, and UI trusted the client callback instead of calling a server verification endpoint.
2. Currency minor-unit conversion (kobo/cents vs major unit) was applied inconsistently across create, verify, and display layers.
3. Webhook signature HMAC was computed on re-serialized JSON (`JSON.stringify(req.body)`) instead of the exact raw request body, and webhook/mutation handlers lacked an idempotency key or unique transaction reference constraint.

## Fix

1. Treat payment scripts as explicit dependencies with a hosted-checkout redirect fallback when blocked; register popup handlers before invoking `resume()`.
2. **Payment Truthfulness:** Never mark an order/booking confirmed from client state alone — always call a server verify endpoint (`verifyTransaction` checking status, reference, amount in minor units, currency, and ownership) inside a DB transaction.
3. Verify webhook HMAC against the raw request body (`await req.text()`), store processed provider event/reference IDs with a unique DB constraint, and make webhook + retry handlers idempotent.
4. Centralize currency minor-unit helpers (`toMinorUnits`, `fromMinorUnits`) so amounts are stored and compared in integer minor units everywhere.

## How to Verify

- Simulate blocked popup / missing inline script and confirm hosted fallback + server verify flow works.
- Replay the exact same webhook payload twice and confirm `200 OK` with only ONE grant/order update and ONE email sent.

## Prevention

- Never trust client checkout callbacks; verify amount, currency, and reference server-side.
- Always use raw body bytes for webhook HMAC verification and enforce DB-level idempotency keys.
