---
name: idempotent-webhook-controller
trigger: Implementing Spring Boot REST controllers for third-party webhooks or payment callbacks
---

# Spring Boot Idempotent Webhook Controller

> **Overview:** Ensures webhook signature verification uses exact raw payload bytes and duplicate deliveries are safely deduplicated.

## When to Self-Invoke
- Creating `/webhooks/**` endpoints or payment/provider callback handlers in Spring Boot.

## How to Apply
1. Verify HMAC/signature over the exact raw request body (`byte[]` / `String` `@RequestBody`), never a re-serialized DTO.
2. Persist provider `eventId` / `reference` with a database unique constraint before applying side effects; return `200 OK` on duplicate delivery.
3. Validate incoming payloads via Bean Validation DTOs and separate provider-specific translation into `integrations/<provider>/`.

## Contract
- Guarantees raw-body signature verification and safe replay idempotency.
- Does NOT trust unverified client/webhook status payloads or duplicate side effects on retries.
