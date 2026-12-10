---
name: iam-least-privilege-policy
trigger: Authoring IAM roles, policies, S3 bucket permissions, or Terraform/CDK infra definitions
---

# AWS IAM Least-Privilege Policy

> **Overview:** Eliminates wildcard `*` admin permissions, hardcoded access keys, and public S3 exposure.

## When to Self-Invoke
- Writing IAM policies, Terraform/CDK stacks, or S3/SQS/Lambda permissions.

## How to Apply
1. Scope every IAM statement to exact actions (`s3:GetObject`, `s3:PutObject`) and exact resource ARNs - never `Action: "*"` or `Resource: "*"` unless required by an AWS read-only action that lacks resource-level scoping.
2. Prefer OIDC federation (GitHub Actions OIDC -> `sts:AssumeRoleWithWebIdentity`) and IAM roles over static `AWS_ACCESS_KEY_ID` secrets.
3. Enforce S3 `BlockPublicAccess`, server-side encryption, and Secrets Manager / SSM Parameter Store for runtime secrets.

## Contract
- Guarantees scoped IAM ARNs/actions and zero static IAM user keys in CI where OIDC works.
- Does NOT grant `AdministratorAccess` or public bucket write/list access.
