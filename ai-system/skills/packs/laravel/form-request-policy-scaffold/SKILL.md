---
name: form-request-policy-scaffold
trigger: Adding Laravel routes, controllers, or authorization checks
---

# Laravel FormRequest & Policy Scaffold

> **Overview:** Keeps validation and RBAC authorization out of controllers and aligned with config-driven permissions.

## When to Self-Invoke
- Creating or modifying Laravel controller actions, routes, or role checks.

## How to Apply
1. Put all input validation in dedicated `FormRequest` classes, never inline `$request->validate()` across repeated endpoints.
2. Enforce authorization through Laravel `Policy` classes / middleware gates backed by role-permission config (per §11).
3. Never read `env()` directly outside `config/*.php` (breaks when `php artisan config:cache` is enabled in production).

## Contract
- Guarantees config-cached env reads, FormRequest validation, and Policy-enforced RBAC.
- Does NOT call `env()` inside controllers/services or fork routes per role.
