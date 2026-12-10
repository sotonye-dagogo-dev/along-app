---
name: retrieval-eval-baseline
trigger: Implementing chunking, embeddings, vector indexing, or RAG retrieval pipelines
---

# Retrieval Eval Baseline

> **Overview:** Requires measurable retrieval quality (`recall@k`, citation grounding) instead of unverified "vibes-based" RAG.

## When to Self-Invoke
- Choosing chunk sizes, embedding models, top-k retrieval, or rerankers.

## How to Apply
1. Store chunk provenance (`source_id`, `section`, `offset`) with every embedding so answers cite verifiable sources.
2. Maintain a small golden Q&A evaluation set in `testing/` and measure `recall@k` / MRR whenever changing chunk size, overlap, or embedding model.
3. Degrade gracefully when no vector index or API key is configured (keyword fallback or explicit unconfigured state).

## Contract
- Guarantees provenance metadata on chunks and repeatable `recall@k` evaluation fixtures.
- Does NOT tune chunking or retrieval parameters without measuring against an eval fixture.
