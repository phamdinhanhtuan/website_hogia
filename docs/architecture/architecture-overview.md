# Architecture Overview

**Status:** Proposed technical organization, pending validation against the approved project architecture.

## Repository boundaries

- `apps/api`: HTTP API, authorization, application services, persistence adapters, integrations.
- `apps/web`: browser/tablet user interface; business rules must remain enforced by the API.
- `packages/shared-types`: stable request/response contracts shared by apps after approval.
- `packages/validation`: shared syntactic validation only where contracts are genuinely shared; server-side validation remains authoritative.
- `infrastructure`: local/deployment infrastructure and operational scripts.
- `docs`: source requirements, decisions, workflows, data dictionary, test evidence.

## Backend module convention

Each confirmed business module should use a consistent internal structure appropriate to its complexity:

```text
<module>/
  <module>.module.ts
  <module>.controller.ts
  <module>.service.ts
  dto/
  policies/       # only where authorization rules require it
  repositories/   # only where persistence abstraction is justified
  tests/
```

Avoid creating empty modules for unconfirmed capabilities. Keep controllers thin; put orchestration in services; enforce authorization and validation server-side; use database transactions for multi-record state changes.

## Frontend convention

- Route segments represent navigable pages/layouts.
- `features/` contains feature-owned UI and API integration.
- `components/` contains genuinely reusable presentation components.
- `lib/` contains infrastructure clients and utilities, not business workflows.
- Avoid duplicating business validation as the sole enforcement mechanism in the browser.

## Architecture constraints to decide from source documents

Database ownership, exact role matrix, state transitions, audit immutability, electronic signatures, offline synchronization, storage lifecycle, OCR approval, and deployment topology are not settled by this document.
