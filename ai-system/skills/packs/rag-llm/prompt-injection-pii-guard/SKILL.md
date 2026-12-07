---
name: prompt-injection-pii-guard
trigger: Sending user files, dataset rows, retrieved chunks, or web content to an LLM provider
---

# Prompt-Injection & PII Guard

> **Overview:** Treats retrieved documents and dataset rows as untrusted data, keeps AI features opt-in/BYOK, and prevents PII leaks.

## When to Self-Invoke
- Building LLM prompts, structured-output helpers, or RAG ingestion over user documents/datasets.

## How to Apply
1. Keep AI calls opt-in (disabled by default, bring-your-own-key) and warn/redact PII before any data leaves the machine.
2. Clearly delimit untrusted data (`<untrusted_document>`) in prompts and validate every LLM response against a strict JSON Schema / Pydantic model before acting on it — never pass raw LLM text to `eval()`, SQL, or shell execution.
3. Cache validated AI-generated configurations locally as reusable static config so repeated runs avoid redundant LLM calls.

## Contract
- Guarantees opt-in external calls, PII boundary checks, and strict schema validation on model outputs.
- Does NOT send user datasets to external LLM APIs silently by default.
