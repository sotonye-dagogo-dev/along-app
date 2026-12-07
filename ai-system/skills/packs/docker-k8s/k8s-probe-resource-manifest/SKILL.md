---
name: k8s-probe-resource-manifest
trigger: Writing or reviewing Kubernetes Deployments, Services, or Helm/Kustomize manifests
---

# Kubernetes Probes & Resource Manifests

> **Overview:** Ensures containers declare liveness/readiness probes, CPU/memory bounds, and non-blocking graceful shutdown.

## When to Self-Invoke
- Authoring or editing Kubernetes YAML manifests (`Deployment`, `StatefulSet`, `CronJob`, `Ingress`).

## How to Apply
1. Define both `readinessProbe` (checks critical dependencies / `/api/health`) and `livenessProbe` (checks process responsiveness without cascading dependency restarts).
2. Set `resources.requests` and `resources.limits` for CPU and memory; avoid `:latest` image tags — pin digest or immutable version tag.
3. Handle `SIGTERM` gracefully with `terminationGracePeriodSeconds` and drop Linux capabilities (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`).

## Contract
- Guarantees safe rollout health checks, bounded scheduling resources, and immutable image references.
- Does NOT deploy `:latest` tags or pods without resource bounds and probes.
