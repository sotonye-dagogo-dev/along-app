---
name: migration-zero-downtime
trigger: Adding or editing Django models and generating files in migrations/
---

# Django Zero-Downtime Migrations

> **Overview:** Prevents table locks, non-null migration crashes, and missing rollback paths in Django schema changes.

## When to Self-Invoke
- Running `makemigrations` or modifying fields on existing populated tables.

## How to Apply
1. Add new columns as `null=True` first (or with safe DB defaults), backfill in a separate data migration (`RunPython` with reverse no-op/handler), then tighten `null=False` in a follow-up deploy.
2. Never edit already-applied migration files; squash or add a forward migration instead.
3. Verify `python manage.py makemigrations --check --dry-run` in CI so un-migrated model changes fail before deploy.

## Contract
- Guarantees expand-and-contract migrations without blocking live reads/writes.
- Does NOT add non-nullable columns without defaults on populated tables in one step.
