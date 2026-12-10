---
name: serverless-coldstart-vpc-check
trigger: Configuring AWS Lambda, ECS Fargate, RDS Proxy, or API Gateway timeouts
---

# AWS Serverless Cold-Start & VPC Check

> **Overview:** Prevents RDS connection exhaustion, unexpected NAT Gateway costs, and API Gateway 29s timeout mismatches.

## When to Self-Invoke
- Deploying Lambda/serverless functions talking to RDS, VPC resources, or external APIs.

## How to Apply
1. Keep Lambda outside a VPC unless it genuinely needs private subnet access; if inside a VPC calling RDS, pair with RDS Proxy (or HTTP pooling) to avoid connection exhaustion.
2. Align timeouts end-to-end: external client timeout < Lambda timeout < API Gateway limit (29s); wrap external calls in `AbortController` timeouts.
3. Set explicit CloudWatch log retention and budget alarms on every environment so free-tier/cost limits cannot silently overflow.

## Contract
- Guarantees aligned timeout budgets and pooled DB connectivity for serverless compute.
- Does NOT leave default infinite CloudWatch retention or unpooled direct RDS connections from high-concurrency Lambdas.
