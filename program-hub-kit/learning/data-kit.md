# Study Path: data-kit

> Rule: read just enough to hand-write the slice, then build. Study and build run side by side.
> Rule: new stack = hand-write slice 0 yourself. Use AI as tutor, not author, for that slice.

## Slice map (what to learn before each slice)

| Slice | Build | Learn first |
|-------|-------|-------------|
| 0 | CLI: load CSV, print profile | pandas user guide ("10 minutes", indexing, groupby); Polars user guide intro; DuckDB "SQL on CSV/Parquet"; basic statistics |
| 1 | Schema inference + data quality report | Tidy Data (Wickham paper); missing-data types (MCAR/MAR/MNAR); outlier methods (IQR, z-score); pandera or Great Expectations docs; read ydata-profiling source for design ideas |
| 2 | Declarative cleaning/transform pipeline (YAML config) | Pydantic v2 models; config design; idempotent transforms; hypothesis (property tests) |
| 3 | HTTP API | FastAPI docs; OpenAPI; async basics; streaming large results |
| 4 | Angular UI | Angular signals; ngx-echarts or Plotly; Fundamentals of Data Visualization (Wilke, free online) |
| 5 | Package + CLI polish | PyPA packaging guide; pyproject.toml; uv; Typer; entry-point plugins; semantic versioning |
| 6 | Optional AI config helper (bring your own key) | LiteLLM or provider SDK; structured output / JSON schema; OWASP Top 10 for LLM apps (dataset text is untrusted input, so prompt injection applies); "Building effective agents" (Anthropic) |
| 7 | RAG over data dictionary and docs | Embeddings, chunking, vector search (sqlite-vec, Chroma local); retrieval metrics (recall@k); DeepLearning.AI short courses |
| 8 | Blind connectors (SQL, REST, Sheets) | SQLAlchemy reflection; pagination patterns; rate limits; secrets (keyring, env) |
| 9 | MCP server exposing the kit | MCP spec and SDK docs; tool schemas; permission boundaries |

## Theory to run in parallel (ties to interview skills)

- Time/space complexity of the operations you use: sort, hash join vs sort-merge join, groupby, window functions. Measure them on 10k, 1M, 10M rows and write the results in `testing/`.
- Memory: eager vs lazy evaluation; chunked reads; columnar formats (Parquet, Arrow).
- Statistics: *Think Stats* (Downey, free); StatQuest videos; Khan Academy statistics.

## Design decisions to settle in the PRD (do not let AI decide alone)

1. Engine behind an interface: pandas (ecosystem), Polars or DuckDB (speed, newer). Pick one default.
2. Config format and schema versioning (saved AI-generated configs must stay valid across versions).
3. What "blind integration" means in v1 (suggest mapping, human confirms).
4. Privacy: nothing leaves the machine unless the user enables an AI provider. PII warning before any LLM call.
5. License (Apache-2.0 suggested; confirm).

## Done-definition per slice

Tests pass, README updated, one benchmark or fixture added, learning-log entry written, skill-gap-matrix row updated.
