---
name: typed-options-di-setup
trigger: Wiring configuration, third-party SDKs, or DI registrations in ASP.NET Core
---

# .NET Typed Options & DI Setup

> **Overview:** Enforces startup-validated `IOptions<T>` configuration and clean interface-backed provider adapters.

## When to Self-Invoke
- Adding `appsettings.json` config sections, background queues, or email/external clients in .NET.

## How to Apply
1. Bind config sections via `AddOptions<T>().BindConfiguration(...).ValidateDataAnnotations().ValidateOnStart()` so missing prod keys fail fast at boot.
2. Register external providers (email, storage, queues) behind an internal interface under `Integrations/` with `IHttpClientFactory` + explicit timeouts.
3. Respect DI lifetimes (`Transient` / `Scoped` / `Singleton`) and avoid `.Result` / `.Wait()` blocking on async tasks.

## Contract
- Guarantees startup-validated config and deadlock-free async DI services.
- Does NOT read raw `IConfiguration["key"]` strings across services without defaults/validation.
