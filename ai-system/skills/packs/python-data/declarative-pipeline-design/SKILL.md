---
name: declarative-pipeline-design
trigger: Building configurable data cleaning, mapping, or transform pipelines
---

# Declarative Pipeline Design

> **Overview:** Keeps data cleaning steps idempotent, schema-versioned, and safe from untrusted dataset text.

## When to Self-Invoke
- Designing YAML/JSON pipeline configs, column mapping helpers, or AI-suggested transform configs.

## How to Apply
1. Version every saved pipeline config (`schema_version`) and validate strictly with typed schemas before executing steps.
2. Make transforms pure and idempotent where possible; reject unknown step types explicitly.
3. Treat dataset cell values and column headers as untrusted input - never `eval()` expressions or interpolate them into raw SQL.
4. Add property/fixture tests verifying empty, duplicate-column, and malformed-row inputs.

## Contract
- Guarantees versioned, deterministic transform specs without code-injection vectors.
- Does NOT execute unvalidated expressions or mutate input files in place without backup/output path.
