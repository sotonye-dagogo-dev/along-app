---
name: tabular-profiling
trigger: Writing code that loads, profiles, or aggregates CSV, Parquet, or tabular datasets
---

# Tabular Profiling

> **Overview:** Ensures dataset ingestion handles schema drift, missingness, large files, and memory budgets safely.

## When to Self-Invoke
- Implementing CSV/Parquet readers, summary stats, outlier detection, or schema inference.

## How to Apply
1. Never load unbounded files into eager memory by default; support chunked/streaming or lazy frames (`Polars`/`DuckDB` scan) with configurable row/memory limits.
2. Separate schema inference (types, null rates, cardinality) from transformation logic; validate with explicit models (`Pydantic`/`pandera`).
3. Distinguish missingness (`NULL`, empty string, sentinel) explicitly and guard division-by-zero / empty-dataframe edge cases.
4. Benchmark on small + large fixtures (e.g., 10k vs 1M rows) and record timings in `testing/`.

## Contract
- Guarantees safe memory-bounded reads and explicit schema validation reports.
- Does NOT silently coerce malformed numeric/date columns without reporting count.
